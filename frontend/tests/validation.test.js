import { describe, expect, it } from "vitest";
import { describeError } from "../src/api/client";
import {
  validateEmployee,
  validatePicture,
  validateSignup,
} from "../src/lib/validation";
import { employeeBody } from "../src/api/employees";

const employee = {
  first_name: "Jordan",
  last_name: "Reed",
  email: "jordan@example.test",
  position: "Developer",
  department: "Engineering",
  salary: "75000",
  date_of_joining: "2026-10-01",
};

describe("Validation at the frontend boundary", () => {
  it("rejects bad salary and impossible calendar dates", () => {
    expect(
      validateEmployee({
        ...employee,
        salary: "-3",
        date_of_joining: "2026-02-31",
      }),
    ).toEqual(
      expect.objectContaining({
        salary: expect.any(String),
        date_of_joining: expect.any(String),
      }),
    );
    expect(validateEmployee(employee)).toEqual({});
  });
  it("matches backend password strength and bcrypt byte limits", () => {
    expect(
      validateSignup({
        username: "person_a",
        email: "a@example.test",
        password: "simple",
        confirmPassword: "simple",
      }).password,
    ).toBeTruthy();
    const long = "Ab1" + "😀".repeat(20);
    expect(
      validateSignup({
        username: "person_a",
        email: "a@example.test",
        password: long,
        confirmPassword: long,
      }).password,
    ).toBeTruthy();
  });
  it("rejects disallowed images and enforces exactly the 2 MB boundary", () => {
    expect(
      validatePicture(
        new File(["bad"], "script.svg", { type: "image/svg+xml" }),
      ),
    ).toMatch(/JPEG/);
    expect(
      validatePicture(
        new File([new Uint8Array(2 * 1024 * 1024)], "good.png", {
          type: "image/png",
        }),
      ),
    ).toBe("");
    expect(
      validatePicture(
        new File([new Uint8Array(2 * 1024 * 1024 + 1)], "large.png", {
          type: "image/png",
        }),
      ),
    ).toMatch(/2 MB/);
  });
  it("builds multipart only when a file is supplied, without client ownership", () => {
    const data = employeeBody({ ...employee, user: "untrusted-id" });
    expect(data.salary).toBe(75000);
    expect(data.user).toBeUndefined();
    const form = employeeBody(
      employee,
      new File(["test"], "photo.png", { type: "image/png" }),
    );
    expect(form).toBeInstanceOf(FormData);
    expect(form.get("profile_picture").name).toBe("photo.png");
    expect(form.get("user")).toBeNull();
  });
});

describe("Safe request errors", () => {
  it("turns rate limits into an actionable wait message", () => {
    expect(
      describeError({
        response: { status: 429, headers: { "retry-after": "120" }, data: {} },
      }).message,
    ).toMatch(/2 minute/);
  });
  it("does not expose stack objects or raw network errors", () => {
    expect(describeError(new Error("SECRET STACK")).message).not.toContain(
      "SECRET",
    );
    expect(
      describeError({ response: { status: 500, data: { stack: "private" } } })
        .message,
    ).not.toContain("private");
  });
});
