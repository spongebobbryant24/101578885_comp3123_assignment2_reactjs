export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const passwordHint =
  "8-72 characters, with an uppercase letter, a lowercase letter and a number. Maximum 72 UTF-8 bytes.";

export function validateSignup(values) {
  const errors = {};
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(values.username.trim()))
    errors.username = "Use 3-30 letters, numbers or underscores.";
  if (!emailPattern.test(values.email.trim()))
    errors.email = "Enter a valid email address.";
  if (
    values.password.length < 8 ||
    values.password.length > 72 ||
    new TextEncoder().encode(values.password).length > 72 ||
    !/[A-Z]/.test(values.password) ||
    !/[a-z]/.test(values.password) ||
    !/[0-9]/.test(values.password)
  ) {
    errors.password =
      "Use 8-72 characters including uppercase, lowercase and a number (at most 72 UTF-8 bytes).";
  }
  if (values.confirmPassword !== values.password)
    errors.confirmPassword = "Passwords do not match.";
  return errors;
}

export function validateLogin(values) {
  const errors = {};
  const identity = values.identity.trim();
  if (!identity) errors.identity = "Enter your username or email.";
  else if (
    identity.includes("@")
      ? !emailPattern.test(identity)
      : !/^[a-zA-Z0-9_]{3,30}$/.test(identity)
  )
    errors.identity = "Enter a valid username or email.";
  if (!values.password) errors.password = "Enter your password.";
  return errors;
}

export function validateEmployee(values) {
  const errors = {};
  for (const [field, min, max] of [
    ["first_name", 2, 60],
    ["last_name", 2, 60],
    ["position", 2, 100],
    ["department", 2, 100],
  ]) {
    const length = values[field].trim().length;
    if (length < min || length > max)
      errors[field] = `Use ${min}-${max} characters.`;
  }
  if (!emailPattern.test(values.email.trim()))
    errors.email = "Enter a valid email address.";
  if (
    !values.salary ||
    !Number.isFinite(Number(values.salary)) ||
    Number(values.salary) <= 0 ||
    Number(values.salary) > 1000000000
  )
    errors.salary = "Enter a positive salary up to 1,000,000,000.";
  const date = new Date(`${values.date_of_joining}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(values.date_of_joining) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== values.date_of_joining
  )
    errors.date_of_joining = "Choose a valid joining date.";
  return errors;
}

export function validatePicture(file) {
  if (!file) return "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return "Choose a JPEG, PNG, or WebP image.";
  if (file.size > MAX_IMAGE_BYTES)
    return "Profile picture must be 2 MB or smaller.";
  return "";
}

export function money(value) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 2,
  }).format(value);
}
export function dateLabel(value) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}
