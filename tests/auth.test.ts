import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

const BASE =
  process.env.CAMPFIRE_TEST_URL || "http://localhost:3001";

async function post(path: string, body: object, cookie = "") {
  return fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify(body),
  });
}

function cookieFrom(res: Response) {
  const value = res.headers.get("set-cookie");

  assert.ok(value);
  assert.match(value, /HttpOnly/i);

  return value.split(";")[0];
}

test("Blocks unauthenticated profile editing", async () => {
  const res = await post("/api/auth", {
    action: "profile",
    name: "Test",
  });

  assert.equal(res.status, 401);
});

test("Complete account lifecycle", async () => {
  const username = `demo_${randomBytes(4).toString("hex")}`;

  const password = randomBytes(16).toString("hex");
  const newPassword = randomBytes(16).toString("hex");

  // Register a fictional account
  const signup = await post("/api/auth", {
    action: "register",
    username,
    password,
  });

  assert.equal(signup.status, 201);

  const account = (await signup.json()).member;
  const cookie = cookieFrom(signup);

  // Edit display name
  const profile = await post(
    "/api/auth",
    {
      action: "profile",
      name: "Demo Member",
    },
    cookie
  );

  assert.equal(profile.status, 200);

  const updated = (await profile.json()).member;

  assert.equal(updated.name, "Demo Member");

  // Create a different squad
  const switched = await post(
    "/api/squad",
    {
      action: "switch",
      mode: "create",
    },
    cookie
  );

  assert.equal(switched.status, 200);

  const newSquad = await switched.json();

  assert.equal(newSquad.id, account.id);
  assert.notEqual(newSquad.code, account.code);

  // Change password
  const changed = await post(
    "/api/auth",
    {
      action: "password",
      currentPassword: password,
      newPassword,
    },
    cookie
  );

  assert.equal(changed.status, 200);

  const newCookie = cookieFrom(changed);

  // Old session must no longer work
  const oldSession = await fetch(`${BASE}/api/auth`, {
    headers: { Cookie: cookie },
  });

  assert.equal((await oldSession.json()).member, null);

  // Logout
  const logout = await post(
    "/api/auth",
    { action: "logout" },
    newCookie
  );

  assert.equal(logout.status, 200);

  // Previous password must fail
  const rejected = await post("/api/auth", {
    action: "login",
    username,
    password,
  });

  assert.equal(rejected.status, 401);

  // New password must work
  const login = await post("/api/auth", {
    action: "login",
    username,
    password: newPassword,
  });

  assert.equal(login.status, 200);

  const restored = (await login.json()).member;

  assert.equal(restored.id, account.id);
  assert.equal(restored.code, newSquad.code);
  assert.equal(restored.name, "Demo Member");
});