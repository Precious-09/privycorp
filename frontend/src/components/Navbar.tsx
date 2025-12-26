import { Link, NavLink } from "react-router-dom";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function Navbar() {
  return (
    <nav className="navbar navbar-dark glass-panel py-2 mb-4">
      <div className="container d-flex align-items-center justify-content-between">
        {/* BRAND */}
        <Link to="/" className="navbar-brand text-warning fw-bold fs-4">
          PrivyCorp
        </Link>

        {/* NAV + WALLET */}
        <div className="d-flex align-items-center gap-3">
          <NavLink
            to="/"
            className="btn btn-outline-warning fw-semibold"
          >
            Home
          </NavLink>

          <NavLink
            to="/dashboard"
            className="btn btn-outline-warning fw-semibold"
          >
            Salary
          </NavLink>

          <NavLink
            to="/votes"
            className="btn btn-outline-warning fw-semibold"
          >
            Votes
          </NavLink>

          <ConnectButton />
        </div>
      </div>
    </nav>
  );
}
