import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function createUploadFixtures() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const folder = resolve(root, "postman/fixtures");
  mkdirSync(folder, { recursive: true });
  const { png } = JSON.parse(
    readFileSync(
      resolve(root, "frontend/integration/avatar.fixture.json"),
      "utf8",
    ),
  );
  const fixtures = {
    "avatar.png": Buffer.from(png, "base64"),
    "not-an-image.txt": Buffer.from(
      "This is a test document, not a profile picture.\n",
    ),
    "too-large.png": Buffer.alloc(2 * 1024 * 1024 + 1),
  };
  for (const [name, contents] of Object.entries(fixtures)) {
    const file = resolve(folder, name);
    if (!existsSync(file)) writeFileSync(file, contents, { flag: "wx" });
  }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  createUploadFixtures();
