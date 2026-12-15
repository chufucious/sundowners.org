const reply = (status) => Response.json({ ok: status === 200 }, {
  status, headers: { "Cache-Control": "no-store" },
});

const MAX_BYTES = 8192;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/donation-request") return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return reply(405);
    if (request.headers.get("Origin") !== url.origin ||
        request.headers.get("Content-Type") !== "application/json") return reply(403);
    if (!env.TURNSTILE_SECRET || !env.EMAIL) return reply(503);
    if (Number(request.headers.get("Content-Length")) > MAX_BYTES) return reply(413);
    if (!request.body) return reply(400);
    let data;
    try {
      const bytes = new Uint8Array(MAX_BYTES);
      let size = 0;
      for await (const chunk of request.body) {
        if (size + chunk.byteLength > MAX_BYTES) return reply(413);
        bytes.set(chunk, size);
        size += chunk.byteLength;
      }
      data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
    } catch {
      return reply(400);
    }
    const { name, email, amount, token, anonymous = false, message = "" } = data ?? {};
    if (typeof name !== "string" || !name.trim() || name.length > 100 || /[\r\n]/.test(name) ||
        typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !Number.isSafeInteger(amount) || amount < 100 || amount > 99999999 ||
        typeof anonymous !== "boolean" || typeof message !== "string" || message.length > 300 ||
        typeof token !== "string" || !token || token.length > 2048) return reply(400);

    try {
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
      });
      if (!verification.ok) return reply(503);
      const result = await verification.json();
      if (!result.success || result.hostname !== url.hostname || result.action !== "donate") return reply(403);
      await env.EMAIL.send({
        from: "donations@sundowners.org",
        to: "sundownersbrc@gmail.com",
        subject: "Rexan 2027 · Request for wire instructions",
        text: [
          "Please email wire instructions to this donor. No payment has been received.",
          "",
          "Name: " + name.trim(),
          "Email: " + email,
          "Intended donation: $" + (amount / 100).toFixed(2) + " USD",
          anonymous ? "Keep this gift anonymous on the website." : "Confirm permission before publishing the donor’s name.",
          "Private message for the crew: " + (message.trim() || "None"),
        ].join("\n"),
      });
      return reply(200);
    } catch {
      return reply(503);
    }
  },
};
