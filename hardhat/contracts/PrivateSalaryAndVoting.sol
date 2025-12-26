// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {
    FHE,
    externalEuint32,
    euint32
} from "@fhevm/solidity/lib/FHE.sol";

import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

contract PrivateSalaryAndVoting is ZamaEthereumConfig {



    struct SalaryEntry {
        uint256 timestamp;
        euint32 amount;
        bool deleted;
    }

    mapping(address => SalaryEntry[]) private salaries;
    mapping(address => euint32) private encryptedSalaryTotal;

    event SalaryAdded(address indexed user, bytes32 amountHandle);
    event SalaryDeleted(address indexed user, uint256 index);
    event SalaryTotalUpdated(address indexed user, bytes32 totalHandle);

    function addSalary(
        uint256 timestamp,
        externalEuint32 encryptedAmount,
        bytes calldata proof
    ) external {
        euint32 amount = FHE.fromExternal(encryptedAmount, proof);

        FHE.allow(amount, msg.sender);
        FHE.allowThis(amount);

        salaries[msg.sender].push(
            SalaryEntry(timestamp, amount, false)
        );

        euint32 newTotal = FHE.add(encryptedSalaryTotal[msg.sender], amount);
        encryptedSalaryTotal[msg.sender] = newTotal;

        FHE.allow(newTotal, msg.sender);
        FHE.allowThis(newTotal);

        emit SalaryAdded(msg.sender, FHE.toBytes32(amount));
        emit SalaryTotalUpdated(msg.sender, FHE.toBytes32(newTotal));
    }

    function deleteSalary(uint256 index) external {
        SalaryEntry storage s = salaries[msg.sender][index];
        require(!s.deleted, "Already deleted");

        encryptedSalaryTotal[msg.sender] =
            FHE.sub(encryptedSalaryTotal[msg.sender], s.amount);

        s.deleted = true;
        s.amount = FHE.asEuint32(0);

        FHE.allow(encryptedSalaryTotal[msg.sender], msg.sender);
        FHE.allowThis(encryptedSalaryTotal[msg.sender]);

        emit SalaryDeleted(msg.sender, index);
        emit SalaryTotalUpdated(
            msg.sender,
            FHE.toBytes32(encryptedSalaryTotal[msg.sender])
        );
    }

    function getSalaryCount(address user) external view returns (uint256) {
        return salaries[user].length;
    }

    function getSalary(
        address user,
        uint256 index
    ) external view returns (
        uint256 timestamp,
        bytes32 amountHandle,
        bool deleted
    ) {
        SalaryEntry storage s = salaries[user][index];
        return (s.timestamp, FHE.toBytes32(s.amount), s.deleted);
    }

    function getEncryptedSalaryTotal(address user)
        external
        view
        returns (bytes32)
    {
        return FHE.toBytes32(encryptedSalaryTotal[user]);
    }

    

    struct VoteSession {
        address creator;
        string decision;           
        uint256 endTime;
        euint32 yesVotes;
        euint32 noVotes;
        bool finalized;
        bool revealRequested;
        uint32 finalYes;
        uint32 finalNo;
    }

    VoteSession[] public sessions;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event VoteCreated(uint256 indexed id, uint256 endTime, string decision);
    event VoteCast(uint256 indexed id, address voter);
    event TallyRevealRequested(uint256 indexed id, bytes32 yesHandle, bytes32 noHandle);
    event VoteFinalized(uint256 indexed id, uint32 yes, uint32 no);

    /* ---------------- CREATE ---------------- */
    function createVote(
        string calldata decision,
        uint256 duration
    ) external {
        require(bytes(decision).length > 0, "Empty decision");
        require(duration > 0, "Invalid duration");

        sessions.push(
            VoteSession({
                creator: msg.sender,
                decision: decision,
                endTime: block.timestamp + duration,
                yesVotes: FHE.asEuint32(0),
                noVotes: FHE.asEuint32(0),
                finalized: false,
                revealRequested: false,
                finalYes: 0,
                finalNo: 0
            })
        );

        emit VoteCreated(
            sessions.length - 1,
            block.timestamp + duration,
            decision
        );
    }

    /* ---------------- VOTE ---------------- */
    function vote(
        uint256 id,
        externalEuint32 encryptedVote,
        bytes calldata proof
    ) external {
        require(id < sessions.length, "Invalid vote");
        require(!hasVoted[id][msg.sender], "Already voted");

        VoteSession storage s = sessions[id];
        require(block.timestamp < s.endTime, "Voting ended");

        euint32 v = FHE.fromExternal(encryptedVote, proof);
        euint32 one = FHE.asEuint32(1);
        euint32 zero = FHE.asEuint32(0);

        s.yesVotes = FHE.add(
            s.yesVotes,
            FHE.select(FHE.eq(v, one), one, zero)
        );

        s.noVotes = FHE.add(
            s.noVotes,
            FHE.select(FHE.eq(v, zero), one, zero)
        );

        FHE.allowThis(s.yesVotes);
        FHE.allowThis(s.noVotes);

        hasVoted[id][msg.sender] = true;
        emit VoteCast(id, msg.sender);
    }

    /* ---------------- REVEAL ---------------- */
    function requestTallyReveal(uint256 id) external {
        VoteSession storage s = sessions[id];

        require(msg.sender == s.creator, "Not creator");
        require(block.timestamp >= s.endTime, "Voting active");
        require(!s.revealRequested, "Already requested");

        s.revealRequested = true;
        s.yesVotes = FHE.makePubliclyDecryptable(s.yesVotes);
        s.noVotes = FHE.makePubliclyDecryptable(s.noVotes);

        emit TallyRevealRequested(
            id,
            FHE.toBytes32(s.yesVotes),
            FHE.toBytes32(s.noVotes)
        );
    }

    /* ---------------- FINALIZE ---------------- */
    function finalizeVote(
        uint256 id,
        uint32 yes,
        uint32 no
    ) external {
        VoteSession storage s = sessions[id];

        require(msg.sender == s.creator, "Only creator");
        require(s.revealRequested, "Reveal not requested");
        require(!s.finalized, "Already finalized");

        s.finalYes = yes;
        s.finalNo = no;
        s.finalized = true;

        emit VoteFinalized(id, yes, no);
    }

    function getVoteCount() external view returns (uint256) {
        return sessions.length;
    }
}
