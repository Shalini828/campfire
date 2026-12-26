import test from "node:test";
import assert from "node:assert/strict";

const BASE =
  process.env.CAMPFIRE_TEST_URL || "http://localhost:3001";

async function post(
  path: string,
  body: object,
  cookie = ""
) {
  return fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify(body),
  });
}

test("Blocks unauthenticated squad access", async () => {
  const res = await fetch(`${BASE}/api/squad`);

  assert.equal(res.status, 401);
});

test("Blocks unauthenticated check-ins", async () => {
  const res = await post("/api/squad", {
    action: "done",
  });

  assert.equal(res.status, 401);
});

test("Blocks unauthenticated cheers", async () => {
  const res = await post("/api/cheers", {
    action: "send",
    message: "Nice work!",
  });

  assert.equal(res.status, 401);
});

test("Creates isolated sessions and synchronises squad data", async () => {
  const suffix = Date.now().toString().slice(-6);

  const firstName = `DemoA${suffix}`;
  const secondName = `DemoB${suffix}`;

  const first = await post("/api/squad", {
    name: firstName,
    code: "",
  });

  assert.equal(first.status, 200);

  const firstData = await first.json();
  const firstHeader = first.headers.get("set-cookie")!;

  assert.match(firstHeader, /HttpOnly/i);

  const firstCookie = firstHeader.split(";")[0];

  const second = await post("/api/squad", {
    name: secondName,
    code: firstData.code,
  });

  assert.equal(second.status, 200);

  const secondData = await second.json();

  const secondCookie = second.headers
    .get("set-cookie")!
    .split(";")[0];

  assert.notEqual(firstData.id, secondData.id);

  const checkIn = await post(
    "/api/squad",
    { action: "done", id: secondData.id },
    firstCookie
  );

  assert.equal(checkIn.status, 200);

  const squadResponse = await fetch(`${BASE}/api/squad`, {
    headers: { Cookie: secondCookie },
  });

  assert.equal(squadResponse.status, 200);

  const members = await squadResponse.json();

  assert.equal(
    members.find((m: any) => m.name === firstName).done,
    true
  );

  assert.equal(
    members.find((m: any) => m.name === secondName).done,
    false
  );

  const cheer = await post(
    "/api/cheers",
    { action: "send", message: "Nice work!" },
    firstCookie
  );

  assert.equal(cheer.status, 200);

  const feed = await post(
    "/api/cheers",
    { action: "list" },
    secondCookie
  );

  assert.equal(feed.status, 200);

  const result = await feed.json();

  assert.ok(
    result.cheers.some(
      (item: any) => item.message === "Nice work!"
    )
  );
});