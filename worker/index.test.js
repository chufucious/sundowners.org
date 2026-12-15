import test from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";

const request = (data) => new Request("https://sundowners.org/api/donation-request", {
  method: "POST", headers: { Origin: "https://sundowners.org", "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Test", email: "test@example.org", amount: 7550, token: "example", ...data }),
});

test("only verified requests notify the camp", async (t) => {
  const sent = [];
  const env = { TURNSTILE_SECRET: "mock", EMAIL: { send: async message => sent.push(message) } };
  const verification = { success: false, hostname: "sundowners.org", action: "donate" };
  t.mock.method(globalThis, "fetch", async () => Response.json(verification));
  for (const data of [{ anonymous: "false" }, { message: "x".repeat(301) }, { amount: -1 }, { email: "invalid" }, { name: " " }, { token: "" }]) {
    assert.equal((await worker.fetch(request(data), env)).status, 400);
  }
  assert.equal((await worker.fetch(request(), env)).status, 403);
  verification.success = true;
  verification.hostname = "example.com";
  assert.equal((await worker.fetch(request(), env)).status, 403);
  assert.equal(sent.length, 0);
  verification.hostname = "sundowners.org";
  assert.equal((await worker.fetch(request({ anonymous: true, message: "See you at sunrise!" }), env)).status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "sundownersbrc@gmail.com");
  assert.match(sent[0].text, /\$75\.50 USD/);
  assert.match(sent[0].text, /Keep this gift anonymous/);
  assert.match(sent[0].text, /See you at sunrise!/);
  env.EMAIL.send = async () => { throw new Error(); };
  assert.equal((await worker.fetch(request(), env)).status, 503);
});

test("bad requests and unavailable verification never send mail", async (t) => {
  const env = { TURNSTILE_SECRET: "mock", EMAIL: { send: t.mock.fn() } };
  const verify = t.mock.method(globalThis, "fetch", async () => Response.json({
    success: true, hostname: "sundowners.org", action: "other",
  }));
  for (const amount of [0, 99, 100.5, 100000000, "100", null]) {
    assert.equal((await worker.fetch(request({ amount }), env)).status, 400);
  }
  for (const [key, value, expected] of [
    ["Origin", "https://elsewhere.example", 403],
    ["Content-Type", "text/plain", 403],
    ["Content-Length", "9000", 413],
  ]) {
    const req = request();
    req.headers.set(key, value);
    assert.equal((await worker.fetch(req, env)).status, expected);
  }
  assert.equal((await worker.fetch(request(), {})).status, 503);
  assert.equal(verify.mock.callCount(), 0);
  assert.equal((await worker.fetch(request(), env)).status, 403);
  verify.mock.mockImplementation(async () => new Response("", { status: 503 }));
  assert.equal((await worker.fetch(request(), env)).status, 503);
  verify.mock.mockImplementation(async () => { throw new Error("offline"); });
  assert.equal((await worker.fetch(request(), env)).status, 503);
  assert.equal(env.EMAIL.send.mock.callCount(), 0);
});

test("streamed requests enforce the byte limit without Content-Length", async (t) => {
  const verify = t.mock.method(globalThis, "fetch", async () => Response.json({ success: false }));
  const env = { TURNSTILE_SECRET: "mock", EMAIL: { send: t.mock.fn() } };
  const original = request({ name: "Zoë" });
  const json = new Uint8Array(await original.arrayBuffer());
  for (const [size, expected] of [[8192, 403], [8193, 413]]) {
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(json);
        controller.enqueue(new Uint8Array(size - json.length).fill(32));
        controller.close();
      },
    });
    const streamed = new Request(original.url, { method: "POST", headers: original.headers, body, duplex: "half" });
    assert.equal(streamed.headers.has("Content-Length"), false);
    assert.equal((await worker.fetch(streamed, env)).status, expected);
  }
  assert.equal(verify.mock.callCount(), 1);
  assert.equal(env.EMAIL.send.mock.callCount(), 0);
});
