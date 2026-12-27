import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { ROLE_LABELS } from "../auth/permissions";
import { DEMO_USERS } from "./users";
import "./Demo.css";

// Shown on every page in demo mode: says the data is fictional, switches
// between the demo users, and leaves the demo.
export default function DemoBanner() {
  const { isDemo, user, startDemo, logout } = useAuth();
  const navigate = useNavigate();

  if (!isDemo) return null;

  return (
    <aside className="demo-banner" aria-label="Demo mode">
      <p>
        <strong>Demo mode</strong> Fictional users, sample data. Try the{" "}
        <Link to="/catalog/EN.601.433">Intro Algorithms prerequisite graph</Link>.
      </p>
      <div className="demo-banner-actions">
        <label htmlFor="demo-user">Viewing as</label>
        <select
          id="demo-user"
          value={user.user_id}
          onChange={(event) => {
            startDemo(event.target.value);
            navigate("/");
          }}
        >
          {DEMO_USERS.map(({ user: option }) => (
            <option key={option.user_id} value={option.user_id}>
              {option.first_name} {option.last_name} ({ROLE_LABELS[option.role]})
            </option>
          ))}
        </select>
        <button
          type="button"
          className="courses-button secondary"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          Exit demo
        </button>
      </div>
    </aside>
  );
}
