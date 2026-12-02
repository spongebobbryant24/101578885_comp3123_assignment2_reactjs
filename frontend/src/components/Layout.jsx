import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Brand, Icon } from "./Shared";

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  function logout() {
    signOut();
    navigate("/login", { replace: true });
  }
  return (
    <div className="app-layout">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="topbar">
        <Link
          to="/employees"
          className="brand-link"
          aria-label="TeamDesk employees"
        >
          <Brand />
        </Link>
        <div className="topbar-right">
          <span className="account">
            <span className="account-initial">
              {user.username.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>{user.username}</strong>
              <small>Personal workspace</small>
            </span>
          </span>
          <button
            className="button button-quiet logout-button"
            onClick={logout}
          >
            <Icon name="logout" size={17} />
            <span>Log out</span>
          </button>
        </div>
      </header>
      <aside className="sidebar">
        <p className="nav-heading">DIRECTORY</p>
        <nav aria-label="Main navigation">
          <NavLink to="/employees" end>
            <Icon name="people" />
            Employees
          </NavLink>
          <NavLink to="/employees/add">
            <Icon name="plus" />
            Add employee
          </NavLink>
        </nav>
        <div className="privacy-card">
          <Icon name="shield" />
          <strong>Your directory is private</strong>
          <p>Each account manages its own employees.</p>
        </div>
        <div className="sidebar-footer">
          COMP3123 Assignment 2<br />
          Student ID: 101578885
        </div>
      </aside>
      <main id="main-content" className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
