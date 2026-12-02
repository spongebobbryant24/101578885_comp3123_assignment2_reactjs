import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createUploadFixtures } from "./create-upload-fixtures.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const secret = () => randomBytes(32).toString("hex");
const jwt = secret();
const rootPassword = secret();
const appPassword = secret();
const viewerPassword = secret();
const settings = {
  JWT_SECRET: jwt,
  MONGO_INITDB_ROOT_PASSWORD: rootPassword,
  MONGO_APP_PASSWORD: appPassword,
  MONGODB_URI: `mongodb://employee_app:${appPassword}@mongo:27017/comp3123_assignment2?authSource=comp3123_assignment2`,
  MONGO_EXPRESS_PASSWORD: viewerPassword,
};

function createIfMissing(relative, content) {
  const destination = resolve(root, relative);
  if (existsSync(destination)) {
    console.log(`Kept existing ${relative}`);
    return;
  }
  writeFileSync(destination, content, { flag: "wx", mode: 0o600 });
  console.log(`Created ${relative}`);
}

let composeEnv = readFileSync(resolve(root, ".env.example"), "utf8");
composeEnv = composeEnv.replace(/^([A-Z_]+)=(.*)$/gm, (line, key) =>
  key in settings ? `${key}=${settings[key]}` : line,
);
createIfMissing(".env", composeEnv);
const backendEnv = readFileSync(
  resolve(root, "backend/.env.example"),
  "utf8",
).replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${jwt}`);
createIfMissing("backend/.env", backendEnv);
createIfMissing(
  "frontend/.env",
  readFileSync(resolve(root, "frontend/.env.example"), "utf8"),
);
createUploadFixtures();
console.log("Private configuration is ready. No secrets were printed.");
console.log("Docker: docker compose up --build");
console.log(
  "Frontend: http://localhost:3000 | API health: http://localhost:5000/health",
);
