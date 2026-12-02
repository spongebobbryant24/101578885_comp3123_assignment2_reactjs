const path = require("path");
const { randomBytes } = require("crypto");
const { createRequire } = require("module");
const { spawn } = require("child_process");
const root = path.resolve(__dirname, "..");
const backendRequire = createRequire(path.join(root, "backend/package.json"));
const { MongoMemoryServer } = backendRequire("mongodb-memory-server");
const mongoose = backendRequire("mongoose");

async function main() {
  // A separate temporary database and random test-only signing key; no real .env is read.
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = randomBytes(48).toString("hex");
  process.env.CORS_ORIGIN = "http://localhost:3000";
  process.env.AUTH_RATE_LIMIT_MAX = "30";
  process.env.API_RATE_LIMIT_MAX = "1000";
  process.env.MONGOMS_DOWNLOAD_IGNORE_MISSING_HEADER = "true";
  const mongo = await MongoMemoryServer.create({
    binary: { version: process.env.MONGOMS_VERSION || "7.0.28" },
    instance: { args: process.platform === "win32" ? [] : ["--nounixsocket"] },
  });
  let server;
  try {
    await mongoose.connect(mongo.getUri(), { dbName: "comp3123_assignment2" });
    const app = backendRequire("./src/app");
    await backendRequire("./src/models/User").init();
    server = await new Promise((resolve) => {
      const value = app.listen(0, "127.0.0.1", () => resolve(value));
    });
    const port = server.address().port;
    const npmCli = process.env.npm_execpath;
    if (!npmCli)
      throw new Error(
        "Run this test using npm run test:fullstack from the project root",
      );
    const child = spawn(
      process.execPath,
      [npmCli, "--prefix", "frontend", "run", "test:fullstack"],
      {
        cwd: root,
        env: { ...process.env, VITE_API_BASE_URL: `http://127.0.0.1:${port}` },
        stdio: "inherit",
      },
    );
    const exitCode = await new Promise((resolve, reject) => {
      child.once("error", reject);
      child.once("exit", resolve);
    });
    process.exitCode = exitCode || 0;
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    // Test files are not user uploads; remove only images from this temporary database.
    const { removePicture } = backendRequire("./src/utils/pictures");
    for (const employee of await backendRequire("./src/models/Employee").find({
      profile_picture: { $ne: null },
    }))
      await removePicture(employee.profile_picture);
    await mongoose.disconnect();
    await mongo.stop();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
