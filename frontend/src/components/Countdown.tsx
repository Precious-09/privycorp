import { useEffect, useState } from "react";

export default function Countdown({ endAt }: { endAt: number }) {
  const [remaining, setRemaining] = useState(
    endAt * 1000 - Date.now()
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(endAt * 1000 - Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [endAt]);

  if (remaining <= 0)
    return (
      <span className="badge bg-danger">
        Voting Closed
      </span>
    );

  const sec = Math.floor(remaining / 1000) % 60;
  const min = Math.floor(remaining / (1000 * 60)) % 60;
  const hr = Math.floor(remaining / (1000 * 60 * 60));

  return (
    <span className="badge bg-secondary">
      Ends in {hr}h {min}m {sec}s
    </span>
  );
}
