import { api } from "./client";

export const employeeFields = [
  "first_name",
  "last_name",
  "email",
  "position",
  "department",
  "salary",
  "date_of_joining",
];

export function employeeBody(values, picture) {
  const data = Object.fromEntries(
    employeeFields.map((name) => [
      name,
      name === "salary" ? Number(values[name]) : values[name].trim(),
    ]),
  );
  if (!picture) return data;
  const form = new FormData();
  Object.entries(data).forEach(([name, value]) =>
    form.append(name, String(value)),
  );
  form.append("profile_picture", picture);
  return form; // The browser sets Content-Type and its multipart boundary.
}

export async function listEmployees(filters, signal) {
  const params = Object.fromEntries(
    Object.entries(filters)
      .filter(([, value]) => value.trim())
      .map(([key, value]) => [key, value.trim()]),
  );
  const path = Object.keys(params).length
    ? "/api/v1/emp/employees/search"
    : "/api/v1/emp/employees";
  return (await api.get(path, { params, signal })).data.data;
}
export async function getEmployee(id, signal) {
  return (
    await api.get(`/api/v1/emp/employees/${encodeURIComponent(id)}`, { signal })
  ).data.data;
}
export async function saveEmployee(id, values, picture) {
  const url = id
    ? `/api/v1/emp/employees/${encodeURIComponent(id)}`
    : "/api/v1/emp/employees";
  return (await api[id ? "put" : "post"](url, employeeBody(values, picture)))
    .data.data;
}
export async function deleteEmployee(id) {
  await api.delete("/api/v1/emp/employees", { params: { eid: id } });
}
