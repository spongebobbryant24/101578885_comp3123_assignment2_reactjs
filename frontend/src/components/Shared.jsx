import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, describeError } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export function Icon({ name, size = 20 }) {
  const paths = {
    people:
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    plus: "M12 5v14M5 12h14",
    search: "m21 21-4.4-4.4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    arrow: "m12 5-7 7 7 7M5 12h14",
    edit: "m16 3 5 5-12 12H4v-5L16 3ZM14 5l5 5",
    shield: "M12 22s9-4 9-11V5l-9-3-9 3v6c0 7 9 11 9 11Zm-4-11 3 3 5-5",
    logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9",
    upload: "M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
    check: "m5 12 4 4L19 6",
    trash: "M3 6h18M9 6V4h6v2m-10 0 1 15h12l1-15M10 10v7m4-7v7",
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.people} />
    </svg>
  );
}

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-icon">
        <Icon name="people" />
      </span>
      <span>
        TeamDesk<span className="brand-dot">.</span>
      </span>
    </span>
  );
}

export function Loading({ message = "Loading your workspace..." }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" />
      {message}
    </div>
  );
}

export function ErrorNotice({
  error,
  issue,
  title = "Please check the following",
}) {
  const result = issue || (error ? describeError(error) : null);
  if (!result) return null;
  return (
    <div className="notice notice-error" role="alert">
      <strong>{title}</strong>
      <p>{result.message}</p>
      {result.details?.length > 0 && (
        <ul>
          {result.details.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SuccessNotice({ children }) {
  if (!children) return null;
  return (
    <div className="notice notice-success" role="status">
      <Icon name="check" size={18} />
      <span>{children}</span>
    </div>
  );
}

export function Field({ name, label, error, hint, ...props }) {
  return (
    <div className="field">
      <label htmlFor={`field-${name}`}>{label}</label>
      <input
        id={`field-${name}`}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `error-${name}` : hint ? `hint-${name}` : undefined
        }
        {...props}
      />
      {error ? (
        <span className="field-error" id={`error-${name}`}>
          {error}
        </span>
      ) : hint ? (
        <span className="field-hint" id={`hint-${name}`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function focusError(errors) {
  document.getElementById(`field-${Object.keys(errors)[0]}`)?.focus();
}

export function EmployeeAvatar({ employee, large = false }) {
  const [src, setSrc] = useState(null);
  const { user } = useAuth();
  const picture = employee?.profile_picture;
  useEffect(() => {
    setSrc(null);
    if (!picture || !/^\/uploads\/[a-f0-9-]{36}\.webp$/.test(picture)) return;
    const controller = new AbortController();
    let objectUrl;
    api
      .get(picture, { responseType: "blob", signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          objectUrl = URL.createObjectURL(data);
          setSrc(objectUrl);
        }
      })
      .catch(() => {}); // An unavailable picture uses the initials placeholder.
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [picture, user?._id]);
  const initials =
    `${employee?.first_name?.[0] || ""}${employee?.last_name?.[0] || ""}`.toUpperCase() ||
    "?";
  return (
    <span className={`avatar ${large ? "avatar-large" : ""}`}>
      {src ? (
        <img src={src} alt={`${employee.first_name} ${employee.last_name}`} />
      ) : (
        <span aria-label="No profile picture">{initials}</span>
      )}
    </span>
  );
}

export function DeleteDialog({
  employee,
  pending,
  error,
  onCancel,
  onConfirm,
}) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      aria-labelledby="delete-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
    >
      <span className="delete-icon">
        <Icon name="trash" size={26} />
      </span>
      <h2 id="delete-title">Delete this employee?</h2>
      <p>
        <strong>
          {employee.first_name} {employee.last_name}
        </strong>{" "}
        will be removed from your directory. Their profile picture will also be
        deleted.
      </p>
      <p className="muted">This action cannot be undone.</p>
      <ErrorNotice error={error} />
      <div className="dialog-actions">
        <button
          className="button button-secondary"
          autoFocus
          disabled={pending}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          className="button button-danger"
          disabled={pending}
          onClick={onConfirm}
        >
          {pending ? "Deleting..." : "Delete employee"}
        </button>
      </div>
    </dialog>
  );
}

export function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow || "YOUR WORKSPACE"}</p>
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  );
}

export function BackLink() {
  return (
    <Link className="back-link" to="/employees">
      <Icon name="arrow" size={16} /> Back to employees
    </Link>
  );
}
