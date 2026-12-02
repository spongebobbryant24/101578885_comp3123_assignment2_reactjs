import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { ErrorNotice, Loading } from "./components/Shared";
import Layout from "./components/Layout";
import { LoginPage, SignupPage } from "./pages/AuthPages";
import EmployeeListPage from "./pages/EmployeeListPage";
import EmployeeDetailsPage from "./pages/EmployeeDetailsPage";
import EmployeeFormPage from "./pages/EmployeeFormPage";
import { Link } from "react-router-dom";

function SessionCheck() {
  const { issue, retry, signOut } = useAuth();
  return (
    <main className="session-check">
      {issue ? (
        <>
          <ErrorNotice issue={issue} title="We could not verify your session" />
          <div className="inline-actions">
            <button className="button button-primary" onClick={retry}>
              Try again
            </button>
            <button
              className="button button-secondary"
              onClick={() => signOut()}
            >
              Sign out
            </button>
          </div>
        </>
      ) : (
        <Loading message="Checking your session..." />
      )}
    </main>
  );
}

function ProtectedRoute() {
  const { session, status } = useAuth();
  const location = useLocation();
  if (!session)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (status === "checking") return <SessionCheck />;
  return <Outlet />;
}

function GuestRoute() {
  const { session, status } = useAuth();
  if (session && status === "checking") return <SessionCheck />;
  if (session) return <Navigate to="/employees" replace />;
  return <Outlet />;
}

function NotFoundPage() {
  const { session } = useAuth();
  return (
    <main className="not-found">
      <p className="eyebrow">404 · PAGE NOT FOUND</p>
      <h1>This page is off the map.</h1>
      <p>Check the address or return to your workspace.</p>
      <Link
        className="button button-primary"
        to={session ? "/employees" : "/login"}
      >
        Go back
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/employees" replace />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/add" element={<EmployeeFormPage />} />
          <Route path="/employees/:id" element={<EmployeeDetailsPage />} />
          <Route path="/employees/:id/edit" element={<EmployeeFormPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
