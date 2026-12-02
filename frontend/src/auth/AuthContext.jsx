import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  api,
  describeError,
  readSession,
  SESSION_KEY,
  SESSION_EXPIRED_EVENT,
} from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const [status, setStatus] = useState(() =>
    readSession() ? "checking" : "signed-out",
  );
  const [issue, setIssue] = useState(null);
  const [sessionMessage, setSessionMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const queryClient = useQueryClient();

  const signOut = useCallback(
    (expired = false) => {
      localStorage.removeItem(SESSION_KEY);
      queryClient.cancelQueries();
      queryClient.clear();
      setSession(null);
      setIssue(null);
      setStatus("signed-out");
      setSessionMessage(
        expired
          ? "Your session expired or is invalid. Please sign in again."
          : "You have been signed out.",
      );
    },
    [queryClient],
  );

  useEffect(() => {
    const expired = () => signOut(true);
    const changed = (event) => {
      if (event.key !== SESSION_KEY && event.key !== null) return;
      queryClient.cancelQueries();
      queryClient.clear();
      setIssue(null);
      const next = readSession();
      setSession(next);
      setStatus(next ? "checking" : "signed-out");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, expired);
    window.addEventListener("storage", changed);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, expired);
      window.removeEventListener("storage", changed);
    };
  }, [queryClient, signOut]);

  useEffect(() => {
    if (!session?.token) return;
    const controller = new AbortController();
    setStatus("checking");
    setIssue(null);
    api
      .get("/api/v1/user/me", { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setSession((previous) =>
          previous ? { ...previous, user: data.data.user } : null,
        );
        setStatus("ready");
      })
      .catch((error) => {
        if (!controller.signal.aborted && error.response?.status !== 401)
          setIssue(describeError(error));
      });
    return () => controller.abort();
  }, [session?.token, attempt]);

  async function signIn(identity, password) {
    setSessionMessage("");
    const key = identity.includes("@") ? "email" : "username";
    const { data } = await api.post(
      "/api/v1/user/login",
      { [key]: identity.trim(), password },
      { skipAuth: true },
    );
    const next = { token: data.data.token, user: data.data.user };
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    queryClient.clear();
    setSessionMessage("");
    setStatus("checking");
    setSession(next);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user,
        status,
        issue,
        sessionMessage,
        signIn,
        signOut,
        retry: () => setAttempt((value) => value + 1),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
