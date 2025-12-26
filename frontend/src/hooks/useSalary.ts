// @ts-ignore
import {
  createEncryptedInput,
  decryptValue,
  initializeFheInstance,
} from "../lib/fhevm";
import { useState } from "react";
import { ethers } from "ethers";
import { useAccount, useChainId } from "wagmi";
import useFhevmSetup from "./useFhevmSetup";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

export interface SalaryRow {
  index: number;
  timestamp: string;
}

export default function useSalary() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { isInitialized } = useFhevmSetup();

  const [total, setTotal] = useState<number | null>(null);
  const [history, setHistory] = useState<SalaryRow[]>([]);
  const [loading, setLoading] = useState(false);

  const provider = () =>
    new ethers.BrowserProvider(window.ethereum as any);
  const signer = async () => (await provider()).getSigner();

  const contract = async () =>
    new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, await signer());

  async function ensureReady() {
    if (!isConnected) throw new Error("Connect wallet");
    if (chainId !== 11155111) throw new Error("Switch to Sepolia");
    if (!isInitialized) await initializeFheInstance();
  }

 
  async function loadSalary() {
    await ensureReady();
    const c = await contract();

    const count = Number(await c.getSalaryCount(address));
    const rows: SalaryRow[] = [];

    for (let i = 0; i < count; i++) {
      const [ts, _handle, deleted] = await c.getSalary(address, i);
      if (deleted) continue;

      rows.push({
        index: i,
        timestamp: new Date(Number(ts) * 1000).toLocaleString(),
      });
    }

    setHistory(rows.reverse());
  }

  /* -------------------------------
     ADD SALARY (ENCRYPTED)
  -------------------------------- */
  async function addSalary(amount: number) {
    if (amount <= 0) throw new Error("Invalid amount");
    await ensureReady();
    setLoading(true);

    try {
      const encrypted = await createEncryptedInput(
        CONTRACT_ADDRESS,
        address!,
        amount
      );

      const c = await contract();
      const ts = Math.floor(Date.now() / 1000);

      await (
        await c.addSalary(ts, encrypted.encryptedData, encrypted.proof)
      ).wait();

      setTotal(null); // force re-decrypt
      await loadSalary();
    } finally {
      setLoading(false);
    }
  }

  /* -------------------------------
     DECRYPT TOTAL ONLY (CORRECT)
  -------------------------------- */
  async function decryptTotal() {
    await ensureReady();
    setLoading(true);

    try {
      const c = await contract();
      const s = await signer();

      let handle = await c.getEncryptedSalaryTotal(address);
      if (typeof handle === "bigint") {
        handle = "0x" + handle.toString(16).padStart(64, "0");
      }

      const value = await decryptValue(handle, CONTRACT_ADDRESS, s);
      setTotal(value);
    } finally {
      setLoading(false);
    }
  }

  return {
    history,
    total,
    loading,
    loadSalary,
    addSalary,
    decryptTotal,
  };
}
