import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import {
  Brand,
  ErrorNotice,
  Field,
  focusError,
  Icon,
  SuccessNotice,
} from "../components/Shared";
import { passwordHint, validateLogin, validateSignup } from "../lib/validation";

function AuthFrame({ children, signup = false }) {
  return (
    <main className="auth-layout">
      <section className="auth-story">
        <Link to="/login" className="brand-link">
          <Brand />
        </Link>
        <div className="story-copy">
          <span className="story-kicker">A LITTLE MORE ORGANIZED.</span>
          <h1>
            Your people.
            <br />
            One clear view.
          </h1>
          <p>
            A calmer way to manage your employee directory, keep details current
            and find the right people.
          </p>
          <div className="story-illustration" aria-hidden="true">
            <div className="mini-profile">
              <span className="mini-avatar">JR</span>
              <div>
                <strong>Jordan Reed</strong>
                <span>Engineering</span>
              </div>
              <span className="mini-check">
                <Icon name="check" size={17} />
              </span>
            </div>
            <div className="mini-profile mini-profile-offset">
              <span className="mini-avatar peach">ML</span>
              <div>
                <strong>Morgan Lee</strong>
                <span>Operations</span>
              </div>
              <span className="mini-check">
                <Icon name="check" size={17} />
              </span>
            </div>
          </div>
          <p className="story-security">
            <Icon name="shield" size={18} />A private workspace for every
            account.
          </p>
        </div>
        <p className="auth-footer">COMP3123 · Jamshaid Mirpour · 101578885</p>
      </section>
      <section className="auth-form-section">
        <div className="auth-form-card">
          <p className="eyebrow">
            {signup ? "MAKE ROOM FOR YOUR TEAM" : "GOOD TO SEE YOU"}
          </p>
          {children}
        </div>
      </section>
    </main>
  );
}

export function LoginPage() {
  const [values, setValues] = useState({ identity: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const { signIn, sessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const change = (event) =>
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  async function submit(event) {
    event.preventDefault();
    const issues = validateLogin(values);
    setErrors(issues);
    setError(null);
    if (Object.keys(issues).length) return focusError(issues);
    setPending(true);
    try {
      await signIn(values.identity, values.password);
      navigate("/employees", { replace: true });
    } catch (issue) {
      setError(issue);
    } finally {
      setPending(false);
    }
  }
  return (
    <AuthFrame>
      <h2>Welcome back</h2>
      <p className="auth-description">Sign in to your employee workspace.</p>
      {sessionMessage.startsWith("Your session") ? (
        <ErrorNotice
          issue={{ message: sessionMessage }}
          title="Sign in again"
        />
      ) : (
        <SuccessNotice>
          {location.state?.notice || sessionMessage}
        </SuccessNotice>
      )}
      <ErrorNotice error={error} />
      <form noValidate onSubmit={submit}>
        <Field
          label="Username or email"
          name="identity"
          value={values.identity}
          onChange={change}
          error={errors.identity}
          autoComplete="username"
          required
        />
        <Field
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={change}
          error={errors.password}
          autoComplete="current-password"
          required
        />
        <button
          className="button button-primary button-full"
          disabled={pending}
        >
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="auth-switch">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </AuthFrame>
  );
}

export function SignupPage() {
  const [values, setValues] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();
  const change = (event) =>
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  async function submit(event) {
    event.preventDefault();
    const issues = validateSignup(values);
    setErrors(issues);
    setError(null);
    if (Object.keys(issues).length) return focusError(issues);
    setPending(true);
    try {
      await api.post(
        "/api/v1/user/signup",
        {
          username: values.username.trim(),
          email: values.email.trim(),
          password: values.password,
        },
        { skipAuth: true },
      );
      navigate("/login", {
        replace: true,
        state: { notice: "Account created. Sign in to get started." },
      });
    } catch (issue) {
      setError(issue);
    } finally {
      setPending(false);
    }
  }
  return (
    <AuthFrame signup>
      <h2>Create your account</h2>
      <p className="auth-description">Start a directory that belongs to you.</p>
      <ErrorNotice error={error} />
      <form noValidate onSubmit={submit}>
        <Field
          label="Username"
          name="username"
          value={values.username}
          onChange={change}
          error={errors.username}
          hint="3-30 letters, numbers or underscores."
          autoComplete="username"
          required
          maxLength={30}
        />
        <Field
          label="Email address"
          name="email"
          type="email"
          value={values.email}
          onChange={change}
          error={errors.email}
          autoComplete="email"
          required
        />
        <Field
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={change}
          error={errors.password}
          hint={passwordHint}
          autoComplete="new-password"
          required
        />
        <Field
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={values.confirmPassword}
          onChange={change}
          error={errors.confirmPassword}
          autoComplete="new-password"
          required
        />
        <button
          className="button button-primary button-full"
          disabled={pending}
        >
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthFrame>
  );
}
