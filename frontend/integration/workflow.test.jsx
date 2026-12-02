import {
  act,
  configure,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "vitest";
import App from "../src/App";
import { AuthProvider } from "../src/auth/AuthContext";
import { api, readSession, SESSION_KEY } from "../src/api/client";
import fixture from "./avatar.fixture.json";

test("React forms use the running API for two-user CRUD, searches, uploads, authorization and 429 handling", async () => {
  configure({ asyncUtilTimeout: 5000 });
  const user = userEvent.setup({ applyAccept: false });
  const suffix = Date.now().toString(36);
  const password = `DemoA${suffix}9`;
  const people = {
    a: { name: "Jordan", surname: "Reed" },
    b: { name: "Morgan", surname: "Lee" },
  };
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const image = new File(
    [Uint8Array.from(atob(fixture.png), (letter) => letter.charCodeAt(0))],
    "test-avatar.png",
    { type: "image/png" },
  );
  URL.createObjectURL = () => "blob:test-picture";
  URL.revokeObjectURL = () => {};
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  window.history.replaceState({}, "", "/signup");
  render(
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>,
  );

  async function fill(label, value) {
    const field = screen.getByLabelText(label, { exact: true });
    await user.clear(field);
    await user.type(field, value);
  }
  async function signup(side) {
    await fill("Username", `ui_${side}_${suffix}`);
    await fill("Email address", `ui_${side}_${suffix}@example.test`);
    await fill("Password", password);
    await fill("Confirm password", password);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await screen.findByRole("heading", { name: "Welcome back" });
    await fill("Username or email", `ui_${side}_${suffix}`);
    await fill("Password", password);
    await user.click(
      screen.getByRole("button", { name: "Sign in", exact: true }),
    );
    await screen.findByRole("heading", { name: "Your people, at a glance." });
    await screen.findByText("Your directory starts here.");
  }
  async function add(side) {
    const main = screen.getByRole("main");
    await user.click(
      within(main).getByRole("link", { name: "Add employee", exact: true }),
    );
    await screen.findByRole("heading", { name: "Add an employee" });
    await fill("First name", people[side].name);
    await fill("Last name", people[side].surname);
    await fill("Email address", `employee_${side}_${suffix}@example.test`);
    await fill("Position", "Developer");
    await fill("Department", "Engineering");
    await fill("Annual salary (CAD)", "75000");
    fireEvent.change(screen.getByLabelText("Date of joining"), {
      target: { value: "2026-10-01" },
    });
    await user.upload(
      screen.getByLabelText("Choose picture"),
      new File(["bad"], "unsafe.svg", { type: "image/svg+xml" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a JPEG");
    await user.upload(
      screen.getByLabelText("Choose picture"),
      new File([new Uint8Array(2 * 1024 * 1024 + 1)], "large.png", {
        type: "image/png",
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("2 MB");
    await user.upload(screen.getByLabelText("Choose picture"), image);
    expect(
      screen.getByAltText("Selected profile picture preview"),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Add employee", exact: true }),
    );
    await screen.findByRole("heading", {
      name: `${people[side].name} ${people[side].surname}`,
      level: 1,
    });
    return screen.getByText("Employee ID").nextElementSibling.textContent;
  }
  async function openURL(url) {
    await act(async () => {
      window.history.pushState({}, "", url);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
  }
  async function searchOwn(side) {
    await user.click(screen.getByRole("link", { name: /Back to employees/ }));
    await fill("Department", "engineering");
    await user.click(
      screen.getByRole("button", { name: "Search", exact: true }),
    );
    await screen.findByText(/Showing matches for/);
    await waitFor(() =>
      expect(
        screen.getByRole("link", {
          name: `${people[side].name} ${people[side].surname}`,
          exact: true,
        }),
      ).toBeInTheDocument(),
    );
    const other = side === "a" ? "b" : "a";
    expect(
      screen.queryByRole("link", {
        name: `${people[other].name} ${people[other].surname}`,
        exact: true,
      }),
    ).not.toBeInTheDocument();
  }

  await signup("a");
  const idA = await add("a");
  await user.click(
    screen.getByRole("link", { name: "Edit employee", exact: true }),
  );
  await screen.findByRole("heading", { name: "Edit employee", level: 1 });
  await fill("Annual salary (CAD)", "79000");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByText("$79,000.00");
  await user.click(screen.getByRole("button", { name: "Log out" }));
  await screen.findByRole("heading", { name: "Welcome back" });
  await openURL(`/employees/${idA}`);
  await screen.findByRole("heading", { name: "Welcome back" });
  await user.click(screen.getByRole("link", { name: "Create an account" }));
  await signup("b");
  const idB = await add("b");
  await searchOwn("b");
  await openURL(`/employees/${idA}`);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "You do not own this employee",
  );
  expect(
    screen.queryByRole("button", { name: "Delete" }),
  ).not.toBeInTheDocument();
  await openURL(`/employees/${idA}/edit`);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "You do not own this employee",
  );
  expect(
    screen.queryByRole("button", { name: "Save changes" }),
  ).not.toBeInTheDocument();
  // The exact DELETE API is also checked from the same frontend Axios client.
  await expect(
    api.delete("/api/v1/emp/employees", { params: { eid: idA } }),
  ).rejects.toMatchObject({ response: { status: 403 } });
  await user.click(screen.getByRole("button", { name: "Log out" }));
  await screen.findByRole("heading", { name: "Welcome back" });
  await fill("Username or email", `ui_a_${suffix}`);
  await fill("Password", password);
  await user.click(
    screen.getByRole("button", { name: "Sign in", exact: true }),
  );
  await screen.findByRole("heading", { name: "Your people, at a glance." });
  await openURL(`/employees/${idB}`);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "You do not own this employee",
  );
  await openURL(`/employees/${idB}/edit`);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "You do not own this employee",
  );
  await expect(
    api.delete("/api/v1/emp/employees", { params: { eid: idB } }),
  ).rejects.toMatchObject({ response: { status: 403 } });
  await openURL(`/employees/${idA}`);
  await screen.findByRole("heading", { name: "Jordan Reed", level: 1 });
  await searchOwn("a");
  await user.click(screen.getByRole("button", { name: "Delete Jordan Reed" }));
  const dialog = await screen.findByRole("dialog", {
    name: "Delete this employee?",
  });
  await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
  expect(
    screen.getByRole("link", { name: "Jordan Reed", exact: true }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Delete Jordan Reed" }));
  await user.click(
    within(await screen.findByRole("dialog")).getByRole("button", {
      name: "Delete employee",
    }),
  );
  await screen.findByText("Employee deleted successfully.");
  const saved = readSession();
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ ...saved, token: "invalid-token-for-testing" }),
  );
  await act(async () => {
    await api.get("/api/v1/emp/employees").catch(() => {});
  });
  await screen.findByRole("heading", { name: "Welcome back" });
  expect(
    screen.getByText(/Your session expired or is invalid/),
  ).toBeInTheDocument();
  for (let count = 0; count < 35; count++) {
    try {
      await api.post("/api/v1/user/login", {}, { skipAuth: true });
    } catch (error) {
      if (error.response?.status === 429) break;
    }
  }
  await fill("Username or email", `ui_a_${suffix}`);
  await fill("Password", "WrongPassword9");
  await user.click(
    screen.getByRole("button", { name: "Sign in", exact: true }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Too many requests",
  );
});
