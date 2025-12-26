import { useEffect, useState } from "react";
import { useAccount, useChainId } from "wagmi";
import useFhevmSetup from "../hooks/useFhevmSetup";
import useSalary from "../hooks/useSalary";

export default function Dashboard() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { isInitialized } = useFhevmSetup();

  const {
    history,
    total,
    loading,
    loadSalary,
    addSalary,
    decryptTotal,
  } = useSalary();

  const [input, setInput] = useState("");

  useEffect(() => {
    if (isConnected && chainId === 11155111) {
      loadSalary();
    }
  }, [isConnected, chainId]);

  if (!isConnected)
    return <div className="warning-box">🔌 Connect wallet</div>;

  if (chainId !== 11155111)
    return <div className="warning-box">⚠ Switch to Sepolia</div>;

  return (
    <div className="container py-4">
      {/* HEADER */}
      <div className="mb-4">
        <h2 className="text-warning fw-bold">💼 Private Salary Dashboard</h2>
        <p className="text-muted">
          Salaries are encrypted on-chain using FHE.
        </p>
      </div>

      {!isInitialized && (
        <div className="warning-box mb-4">
          ⏳ Initializing privacy engine…
        </div>
      )}

      {/* TOP ROW */}
      <div className="row g-4 mb-5">
        {/* ADD SALARY */}
        <div className="col-md-6">
          <div className="card glass-panel p-4 h-100">
            <h5 className="mb-3">🔐 Add Salary</h5>

            <input
              type="number"
              className="form-control mb-3"
              placeholder="Enter salary amount"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!isInitialized || loading}
            />

            <button
              className="btn btn-outline-warning w-100 fw-semibold"
              disabled={!isInitialized || loading || !input}
              onClick={async () => {
                await addSalary(Number(input));
                setInput("");
              }}
            >
              {loading ? "Encrypting…" : "Encrypt & Save Salary"}
            </button>
          </div>
        </div>

        {/* TOTAL */}
        <div className="col-md-6">
          <div className="card glass-panel p-4 h-100 text-center">
            <h5 className="mb-3">💰 Total Salary</h5>

            <div className="display-6 my-3">
              {total !== null ? `$${total}` : "— —"}
            </div>

            <button
              className="btn btn-success w-100 fw-semibold"
              onClick={decryptTotal}
              disabled={!isInitialized || loading}
            >
              🔓 Decrypt Total
            </button>
          </div>
        </div>
      </div>

      {/* HISTORY */}
      <div className="card glass-panel p-4">
        <h5 className="mb-3">📊 Salary History</h5>

        {history.length === 0 ? (
          <p className="text-muted">No salary records yet</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-dark table-sm mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th className="text-end">Amount</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.index}>
                    <td>{h.timestamp}</td>
                    <td className="text-end">🔒 Encrypted</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
