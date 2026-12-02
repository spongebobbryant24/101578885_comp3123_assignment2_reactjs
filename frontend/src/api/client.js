import axios from "axios";

export const SESSION_KEY = "comp3123_assignment2_session";
export const SESSION_EXPIRED_EVENT = "teamdesk:session-expired";

export function readSession() {
  try {
    const value = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (
      typeof value?.token !== "string" ||
      !value.token ||
      typeof value?.user?._id !== "string"
    )
      return null;
    return value;
  } catch {
    return null;
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const session = readSession();
  if (session && !config.skipAuth)
    config.headers.Authorization = `Bearer ${session.token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.skipAuth) {
      localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);

export function describeError(error) {
  const status = error?.response?.status;
  const payload = error?.response?.data?.error;
  let message =
    typeof payload?.message === "string"
      ? payload.message
      : "We could not complete that request. Please try again.";
  if (!error?.response)
    message =
      "Cannot reach the server. Check your connection and make sure the application is running.";
  if (status === 429) {
    const seconds = Number(error.response.headers?.["retry-after"]);
    message =
      seconds > 0
        ? `Too many requests. Please try again in about ${Math.max(1, Math.ceil(seconds / 60))} minute(s).`
        : "Too many requests. Please wait a few minutes and try again.";
  }
  const details = Array.isArray(payload?.details)
    ? payload.details
        .filter((item) => typeof item?.message === "string")
        .map((item) => item.message)
    : [];
  return { status, message, details: [...new Set(details)] };
}
