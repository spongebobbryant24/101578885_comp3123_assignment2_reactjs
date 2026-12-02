const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs/promises");
const path = require("path");
const { randomBytes } = require("crypto");
const request = require("supertest");
const mongoose = require("mongoose");
const sharp = require("sharp");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomBytes(48).toString("hex");
process.env.CORS_ORIGIN = "http://localhost:3000";
process.env.API_RATE_LIMIT_MAX = "1000";
process.env.AUTH_RATE_LIMIT_MAX = "1000";
process.env.MONGOMS_DOWNLOAD_IGNORE_MISSING_HEADER = "true";
const app = require("../src/app");
const User = require("../src/models/User");
const Employee = require("../src/models/Employee");
const { uploadDirectory } = require("../src/middleware/upload");
let mongo, image, tokenA, tokenB, userA, userB, employeeA, employeeB;
const password = `Demo${randomBytes(8).toString("hex")}9`;
const details = {
  first_name: "Jordan",
  last_name: "Reed",
  email: "jordan@example.test",
  position: "Software Developer",
  salary: 75000,
  date_of_joining: "2026-10-01",
  department: "Engineering",
};
const bearer = (token) => ({ Authorization: `Bearer ${token}` });
const withFields = (req, data = details) =>
  Object.entries(data).reduce(
    (result, [key, value]) => result.field(key, String(value)),
    req,
  );

before(
  async () => {
    mongo = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || "7.0.28" },
      instance: {
        args: process.platform === "win32" ? [] : ["--nounixsocket"],
      },
    });
    await mongoose.connect(mongo.getUri(), { dbName: "comp3123_assignment2" });
    await User.init();
    image = await sharp({
      create: { width: 64, height: 64, channels: 3, background: "#287760" },
    })
      .png()
      .toBuffer();
    for (const suffix of ["a", "b"]) {
      const signup = await request(app)
        .post("/api/v1/user/signup")
        .send({
          username: `tester_${suffix}`,
          email: `${suffix}@example.test`,
          password,
        });
      assert.equal(signup.status, 201);
      const login = await request(app)
        .post("/api/v1/user/login")
        .send({ username: `tester_${suffix}`, password });
      assert.equal(login.status, 200);
      if (suffix === "a") {
        tokenA = login.body.data.token;
        userA = signup.body.data.user;
      } else {
        tokenB = login.body.data.token;
        userB = signup.body.data.user;
      }
    }
    const a = await withFields(
      request(app).post("/api/v1/emp/employees").set(bearer(tokenA)),
    ).attach("profile_picture", image, {
      filename: "../../unsafe.png",
      contentType: "image/png",
    });
    assert.equal(a.status, 201, JSON.stringify(a.body));
    employeeA = a.body.data;
    const b = await request(app)
      .post("/api/v1/emp/employees")
      .set(bearer(tokenB))
      .send({ ...details, first_name: "Morgan", email: "morgan@example.test" });
    assert.equal(b.status, 201);
    employeeB = b.body.data;
  },
  { timeout: 180000 },
);

after(async () => {
  if (mongoose.connection.readyState === 1) {
    for (const employee of await Employee.find({
      profile_picture: { $ne: null },
    })) {
      await fs
        .unlink(
          path.join(uploadDirectory, path.basename(employee.profile_picture)),
        )
        .catch(() => {});
    }
    await mongoose.disconnect();
  }
  if (mongo) await mongo.stop();
});

test("Passwords are hashed and never returned; username and email login both work", async () => {
  const saved = await User.findById(userA._id).select("+password");
  assert.notEqual(saved.password, password);
  assert.match(saved.password, /^\$2[aby]\$/);
  assert.equal(userA.password, undefined);
  const login = await request(app)
    .post("/api/v1/user/login")
    .send({ email: userA.email, password });
  assert.equal(login.status, 200);
  assert.equal(login.body.data.user.password, undefined);
});

test("Duplicate signup gives 409 and incorrect login gives 401", async () => {
  assert.equal(
    (
      await request(app)
        .post("/api/v1/user/signup")
        .send({ username: userA.username, email: userA.email, password })
    ).status,
    409,
  );
  assert.equal(
    (
      await request(app)
        .post("/api/v1/user/login")
        .send({ username: userA.username, password: "WrongPassword8" })
    ).status,
    401,
  );
});

test("Session check returns the current user; malformed subject is a JSON 401", async () => {
  const me = await request(app).get("/api/v1/user/me").set(bearer(tokenA));
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user._id, userA._id);
  const malformed = jwt.sign(
    { sub: "not-an-objectid" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
  assert.equal(
    (await request(app).get("/api/v1/user/me").set(bearer(malformed))).status,
    401,
  );
});

for (const side of ["A", "B"]) {
  test(`User ${side} sees and searches only their employees`, async () => {
    const token = side === "A" ? tokenA : tokenB;
    const own = side === "A" ? employeeA : employeeB;
    const list = await request(app)
      .get("/api/v1/emp/employees")
      .set(bearer(token));
    assert.equal(list.status, 200);
    assert.deepEqual(
      list.body.data.map((item) => item._id),
      [own._id],
    );
    const search = await request(app)
      .get("/api/v1/emp/employees/search")
      .query({ department: "engineer", position: "DEVELOPER" })
      .set(bearer(token));
    assert.equal(search.status, 200);
    assert.deepEqual(
      search.body.data.map((item) => item._id),
      [own._id],
    );
  });
  for (const method of ["get", "put", "delete"]) {
    test(`User ${side} cannot ${method.toUpperCase()} the other user's employee`, async () => {
      const token = side === "A" ? tokenA : tokenB;
      const other = side === "A" ? employeeB : employeeA;
      const url =
        method === "delete"
          ? `/api/v1/emp/employees?eid=${other._id}`
          : `/api/v1/emp/employees/${other._id}`;
      let req = request(app)[method](url).set(bearer(token));
      if (method === "put") req = req.send({ salary: 88000 });
      const response = await req;
      assert.equal(response.status, 403);
    });
  }
}

test("Search treats regex characters literally and rejects object, duplicate and unknown parameters", async () => {
  for (const text of [".*", "\\", "no matching department"]) {
    const result = await request(app)
      .get("/api/v1/emp/employees/search")
      .query({ department: text })
      .set(bearer(tokenA));
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.data, []);
  }
  for (const query of [
    "department=%00",
    "department[$ne]=x",
    "department=a&department=b",
    "department=x&user=bad",
    "",
  ]) {
    const response = await request(app)
      .get(`/api/v1/emp/employees/search?${query}`)
      .set(bearer(tokenA));
    assert.equal(response.status, 400);
  }
});

test("Uploaded files have safe unique paths, real WebP contents and owner-only access", async () => {
  assert.match(employeeA.profile_picture, /^\/uploads\/[a-f0-9-]{36}\.webp$/);
  const own = await request(app)
    .get(employeeA.profile_picture)
    .set(bearer(tokenA));
  assert.equal(own.status, 200);
  assert.match(own.headers["content-type"], /image\/webp/);
  assert.equal((await sharp(own.body).metadata()).format, "webp");
  assert.equal(
    (await request(app).get(employeeA.profile_picture).set(bearer(tokenB)))
      .status,
    404,
  );
  assert.equal((await request(app).get(employeeA.profile_picture)).status, 401);
});

test("Spoofed image contents, invalid type and oversized upload are rejected", async () => {
  const cases = [
    {
      data: Buffer.from("<script>invalid</script>"),
      name: "fake.png",
      type: "image/png",
      status: 400,
    },
    {
      data: Buffer.from("<svg></svg>"),
      name: "avatar.svg",
      type: "image/svg+xml",
      status: 400,
    },
    {
      data: Buffer.alloc(2 * 1024 * 1024 + 1),
      name: "large.png",
      type: "image/png",
      status: 413,
    },
  ];
  for (const item of cases) {
    const response = await withFields(
      request(app).post("/api/v1/emp/employees").set(bearer(tokenA)),
    ).attach("profile_picture", item.data, {
      filename: item.name,
      contentType: item.type,
    });
    assert.equal(response.status, item.status, JSON.stringify(response.body));
  }
});

test("Picture-only update works and replacement removes the previous stored file", async () => {
  const previous = employeeA.profile_picture;
  const response = await request(app)
    .put(`/api/v1/emp/employees/${employeeA._id}`)
    .set(bearer(tokenA))
    .attach("profile_picture", image, {
      filename: "new.png",
      contentType: "image/png",
    });
  assert.equal(response.status, 200);
  employeeA = response.body.data;
  assert.notEqual(employeeA.profile_picture, previous);
  await assert.rejects(
    fs.access(path.join(uploadDirectory, path.basename(previous))),
  );
});

test("Ownership and stored path cannot be assigned by the client", async () => {
  for (const changes of [
    { user: userB._id },
    { profile_picture: "/uploads/unsafe.html" },
  ]) {
    const response = await request(app)
      .post("/api/v1/emp/employees")
      .set(bearer(tokenA))
      .send({ ...details, ...changes });
    assert.equal(response.status, 400);
  }
});

test("CORS permits only the configured origin; preflight supports Authorization", async () => {
  const allowed = await request(app)
    .get("/health")
    .set("Origin", "http://localhost:3000");
  assert.equal(
    allowed.headers["access-control-allow-origin"],
    "http://localhost:3000",
  );
  assert.equal(
    (
      await request(app)
        .get("/health")
        .set("Origin", "https://untrusted.example")
    ).status,
    403,
  );
  const preflight = await request(app).options("/api/v1/emp/employees").set({
    Origin: "http://localhost:3000",
    "Access-Control-Request-Method": "POST",
    "Access-Control-Request-Headers": "Authorization,Content-Type",
  });
  assert.equal(preflight.status, 204);
  assert.match(
    preflight.headers["access-control-allow-headers"],
    /Authorization/,
  );
  assert.equal(allowed.headers["x-content-type-options"], "nosniff");
});

test("Owner update persists and delete returns exactly 204 and removes the picture", async () => {
  const update = await request(app)
    .put(`/api/v1/emp/employees/${employeeA._id}`)
    .set(bearer(tokenA))
    .send({ salary: 82000 });
  assert.equal(update.status, 200);
  const get = await request(app)
    .get(`/api/v1/emp/employees/${employeeA._id}`)
    .set(bearer(tokenA));
  assert.equal(get.body.data.salary, 82000);
  const picture = get.body.data.profile_picture;
  const deleted = await request(app)
    .delete(`/api/v1/emp/employees?eid=${employeeA._id}`)
    .set(bearer(tokenA));
  assert.equal(deleted.status, 204);
  assert.equal(deleted.text, "");
  await assert.rejects(
    fs.access(path.join(uploadDirectory, path.basename(picture))),
  );
  assert.equal(
    (
      await request(app)
        .get(`/api/v1/emp/employees/${employeeA._id}`)
        .set(bearer(tokenA))
    ).status,
    404,
  );
});
