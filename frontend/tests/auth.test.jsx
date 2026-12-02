import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, expect, it, vi } from "vitest";
import App from "../src/App";
import { AuthProvider } from "../src/auth/AuthContext";
import { api, SESSION_KEY } from "../src/api/client";

const saved = {
  token: "test-only-token",
  user: {
    _id: "507f191e810c19729de860ea",
    username: "person_a",
    email: "a@example.test",
  },
};
const response = (config, status, data) => ({
  status,
  statusText: String(status),
  headers: {},
  config,
  data,
});

beforeEach(() => {
  api.defaults.adapter = vi.fn(async (config) => {
    if (config.url.endsWith("/me"))
      return response(config, 200, { data: { user: saved.user } });
    if (config.url.endsWith("/employees"))
      return response(config, 200, { data: [], count: 0 });
    throw new Error("Unexpected request");
  });
});

function open(path) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

it("redirects a logged-out visitor from employee edit to login", async () => {
  open("/employees/507f191e810c19729de860ea/edit");
  expect(
    await screen.findByRole("heading", { name: "Welcome back" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Save changes" }),
  ).not.toBeInTheDocument();
});

it("restores a saved session through the backend before showing protected content", async () => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(saved));
  open("/employees");
  expect(
    await screen.findByRole("heading", { name: "Your people, at a glance." }),
  ).toBeInTheDocument();
  expect(
    await screen.findByText("Your directory starts here."),
  ).toBeInTheDocument();
  const requests = api.defaults.adapter.mock.calls.map(([config]) => config);
  expect(requests[0].headers.Authorization).toBe("Bearer test-only-token");
});

it("logout clears storage and returns to the login screen", async () => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(saved));
  open("/employees");
  await userEvent.click(await screen.findByRole("button", { name: "Log out" }));
  expect(
    await screen.findByRole("heading", { name: "Welcome back" }),
  ).toBeInTheDocument();
  expect(localStorage.getItem(SESSION_KEY)).toBeNull();
});

it("an invalid saved token is cleared and prompts a new login", async () => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(saved));
  api.defaults.adapter = async (config) =>
    Promise.reject({
      config,
      response: response(config, 401, { error: { message: "Invalid token" } }),
    });
  open("/employees");
  expect(
    await screen.findByRole("heading", { name: "Welcome back" }),
  ).toBeInTheDocument();
  expect(
    screen.getByText(/Your session expired or is invalid/),
  ).toBeInTheDocument();
  await waitFor(() => expect(localStorage.getItem(SESSION_KEY)).toBeNull());
});
