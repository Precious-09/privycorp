import { useEffect, useState } from "react";
import useVoting from "../hooks/useVoting";

export default function Votes() {
  const {
    votes,
    loadVotes,
    createVote,
    voteYes,
    voteNo,
    requestReveal,
    finalize,
  } = useVoting();

  const [decision, setDecision] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadVotes();
  }, []);

  return (
    <div className="container py-5">
      {/* HEADER */}
      <div className="mb-4">
        <h2 className="text-warning fw-bold">🗳 Company Decisions</h2>
        <p className="text-muted">
          Encrypted voting on company decisions
        </p>
      </div>

      {/* CREATE VOTE */}
      <div className="glass-panel p-4 mb-5">
        <h5>Create New Vote</h5>
        <input
          className="form-control mb-3"
          placeholder="Decision text"
          value={decision}
          onChange={(e) => setDecision(e.target.value)}
        />
        <button
          className="btn btn-warning w-100"
          disabled={!decision || creating}
          onClick={async () => {
            setCreating(true);
            await createVote(decision, 3600); // 1 hour
            setDecision("");
            setCreating(false);
          }}
        >
          {creating ? "Creating..." : "Create Vote"}
        </button>
      </div>

      {/* VOTES */}
      <div className="row g-4">
        {votes.map((v) => (
          <div key={v.id} className="col-md-6 col-lg-4">
            <div className="glass-panel p-4 h-100 d-flex flex-column">
              <h6 className="fw-semibold">{v.decision}</h6>
              <p className="text-muted small">
                Ends: {new Date(v.endTime * 1000).toLocaleString()}
              </p>

              {/* VOTING */}
              {!v.finalized && (
                <>
                  {v.hasVoted ? (
                    <div className="alert alert-info mt-3">
                      ✅ You already voted
                    </div>
                  ) : (
                    <div className="d-flex gap-2 mt-3">
                      <button
                        className="btn btn-success w-50"
                        disabled={!v.canVote}
                        onClick={() => voteYes(v.id)}
                      >
                        Yes
                      </button>
                      <button
                        className="btn btn-danger w-50"
                        disabled={!v.canVote}
                        onClick={() => voteNo(v.id)}
                      >
                        No
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* RESULTS */}
              {v.finalized && (
                <div className="mt-3 text-center">
                  <p>✅ Yes: <b>{v.finalYes}</b></p>
                  <p>❌ No: <b>{v.finalNo}</b></p>
                </div>
              )}

              {/* CREATOR ACTIONS */}
              <div className="mt-auto">
                {v.canReveal && (
                  <button
                    className="btn btn-warning w-100 mt-3"
                    onClick={() => requestReveal(v.id)}
                  >
                    Request Reveal
                  </button>
                )}

                {v.canFinalize && (
                  <button
                    className="btn btn-primary w-100 mt-2"
                    onClick={() => finalize(v.id)}
                  >
                    Finalize Vote
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
