import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="container py-5">
      {/* HERO */}
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold text-warning mb-3">
          🔐 Confidential Finance on Ethereum
        </h1>

        <p className="text-muted fs-5 mx-auto" style={{ maxWidth: 720 }}>
          A next-generation Web3 application powered by{" "}
          <b>Fully Homomorphic Encryption (FHE)</b>.  
          Manage salaries and vote on decisions while your data remains
          <b> encrypted at all times</b> — even during computation.
        </p>

        <div className="d-flex justify-content-center gap-3 mt-4 flex-wrap">
          <Link
            to="/dashboard"
            className="btn btn-warning px-4 py-2 rounded-pill text-dark fw-semibold"
          >
            💼 Salary Dashboard
          </Link>

          <Link
            to="/votes"
            className="btn btn-outline-warning px-4 py-2 rounded-pill fw-semibold"
          >
            🗳 Confidential Voting
          </Link>
        </div>
      </div>

      {/* FEATURES */}
      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card glass-panel p-4 h-100">
            <h5 className="mb-2">🔒 End-to-End Encryption</h5>
            <p className="text-muted small mb-0">
              All sensitive values are encrypted client-side and stored on-chain
              as ciphertext. Smart contracts never see your raw data.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card glass-panel p-4 h-100">
            <h5 className="mb-2">🧮 Compute on Encrypted Data</h5>
            <p className="text-muted small mb-0">
              Using Zama’s FHEVM, the contract can calculate totals and tallies
              directly on encrypted values — no decryption required.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card glass-panel p-4 h-100">
            <h5 className="mb-2">🗳 Trustless Private Governance</h5>
            <p className="text-muted small mb-0">
              Votes remain private during the session and are only revealed
              after the deadline using verifiable decryption.
            </p>
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="card glass-panel p-4 mb-5">
        <h5 className="mb-3">⚙️ How It Works</h5>
        <ol className="text-muted small mb-0">
          <li className="mb-2">
            Users encrypt values locally using Zama’s FHE SDK.
          </li>
          <li className="mb-2">
            Encrypted inputs are sent to Ethereum smart contracts.
          </li>
          <li className="mb-2">
            Contracts compute directly on ciphertext using FHE operations.
          </li>
          <li>
            Results are decrypted only when explicitly requested and permitted.
          </li>
        </ol>
      </div>

      {/* FOOTER */}
      <div className="text-center text-muted small">
        Built with ❤️ using Zama FHEVM · Ethereum Sepolia · Privacy-by-Design
      </div>
    </div>
  );
}
