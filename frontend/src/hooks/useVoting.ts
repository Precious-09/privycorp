import { useState } from "react";
import { ethers } from "ethers";
import { useAccount, useChainId } from "wagmi";
import {
  createEncryptedInput,
  decryptMultipleHandles,
  initializeFheInstance,
} from "../lib/fhevm";
import useFhevmSetup from "./useFhevmSetup";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

export interface VoteRow {
  id: number;
  decision: string;
  endTime: number;
  finalized: boolean;
  revealRequested: boolean;
  finalYes: number;
  finalNo: number;
  hasVoted: boolean;
  canVote: boolean;
  canReveal: boolean;
  canFinalize: boolean;
}

export default function useVoting() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { isInitialized } = useFhevmSetup();

  const [votes, setVotes] = useState<VoteRow[]>([]);

  const rpc = new ethers.JsonRpcProvider(import.meta.env.VITE_SEPOLIA_RPC);
  const provider = () => new ethers.BrowserProvider(window.ethereum as any);
  const signer = async () => (await provider()).getSigner();

  const read = () =>
    new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, rpc);

  const write = async () =>
    new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, await signer());

  async function ensureReady() {
    if (!isConnected) throw new Error("Connect wallet");
    if (chainId !== 11155111) throw new Error("Switch to Sepolia");
    if (!isInitialized) await initializeFheInstance();
  }

  /* ---------------- LOAD VOTES ---------------- */
  async function loadVotes() {
    await ensureReady();
    const c = read();

    const count = Number(await c.getVoteCount());
    const rows: VoteRow[] = [];
    const now = Date.now() / 1000;

    for (let i = 0; i < count; i++) {
      const s = await c.sessions(i);
      const voted = address ? await c.hasVoted(i, address) : false;

      rows.push({
        id: i,
        decision: s.decision,
        endTime: Number(s.endTime),
        finalized: s.finalized,
        revealRequested: s.revealRequested,
        finalYes: s.finalized ? Number(s.finalYes) : 0,
        finalNo: s.finalized ? Number(s.finalNo) : 0,
        hasVoted: voted,
        canVote: !voted && now < Number(s.endTime),
        canReveal:
          address?.toLowerCase() === s.creator.toLowerCase() &&
          !s.revealRequested &&
          now >= Number(s.endTime),
        canFinalize:
          address?.toLowerCase() === s.creator.toLowerCase() &&
          s.revealRequested &&
          !s.finalized,
      });
    }

    setVotes(rows.reverse());
  }

  /* ---------------- CREATE VOTE ---------------- */
  async function createVote(decision: string, duration: number) {
    await ensureReady();
    const c = await write();
    await (await c.createVote(decision, duration)).wait();
    await loadVotes();
  }

  /* ---------------- CAST VOTE ---------------- */
  async function castVote(id: number, value: 0 | 1) {
    await ensureReady();

    const encrypted = await createEncryptedInput(
      CONTRACT_ADDRESS,
      address!,
      value
    );

    const c = await write();
    await (await c.vote(id, encrypted.encryptedData, encrypted.proof)).wait();
    await loadVotes();
  }

  /* ---------------- REVEAL ---------------- */
  async function requestReveal(id: number) {
    await ensureReady();
    const c = await write();
    await (await c.requestTallyReveal(id)).wait();
    await loadVotes();
  }

  /* ---------------- FINALIZE ---------------- */
  async function finalize(id: number) {
    await ensureReady();

    const c = read();
    const s = await c.sessions(id);

    const handles = [
      ethers.hexlify(s.yesVotes),
      ethers.hexlify(s.noVotes),
    ];

    const signerInstance = await signer();

    const { cleartexts, decryptionProof, values } =
      await decryptMultipleHandles(
        CONTRACT_ADDRESS,
        signerInstance,
        handles
      );

    const w = await write();
    await (
      await w.finalizeVote(id, values[0], values[1])
    ).wait();

    await loadVotes();
  }

  return {
    votes,
    loadVotes,
    createVote,
    voteYes: (id: number) => castVote(id, 1),
    voteNo: (id: number) => castVote(id, 0),
    requestReveal,
    finalize,
  };
}
