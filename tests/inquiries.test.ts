import test from "node:test";
import assert from "node:assert/strict";
import { SMTPServer } from "smtp-server";
import nodemailer from "nodemailer";
import { message, submit } from "../lib/mail";
import { validate } from "../lib/inquiry-validation";

function inquiry() {
  const form = new FormData();
  form.set("name", "  Éva O’Neil  ");
  form.set("email", "eva@example.org");
  form.set("service", "nuru");
  return form;
}

test("validates names, service allowlist and email headers", () => {
  assert.equal(validate(inquiry()).data.name, "Éva O’Neil");
  for (const [field, invalid] of [
    ["service", "other"], ["name", "   "], ["name", "x".repeat(101)],
    ["email", "bad@"], ["email", "a".repeat(250) + "@example.org"],
    ["email", "test@example.org\r\nBcc:a@example.org"], ["name", "a\nb"],
  ] as const) {
    const form = inquiry();
    form.set(field, invalid);
    assert.ok(validate(form).errors[field]);
  }
});

test("duplicate blocked, failed delivery releases the reservation for retry", async () => {
  let pending = false;
  let fail = true;
  const provider = {
    enabled: () => true,
    async reserve() {
      if (pending) return null;
      pending = true;
      return async () => { pending = false; return 1; };
    },
    async deliver() { if (fail) throw Error(); },
  };
  const send = () => submit(inquiry(), new Headers(), provider);
  assert.equal((await send()).status, 503);
  fail = false;
  assert.deepEqual((await Promise.all([send(), send()])).map(r => r.status), [200, 429]);
});

test("local test inbox receives the service and visitor Reply-To", async t => {
  let raw = "";
  const server = new SMTPServer({
    disabledCommands: ["AUTH", "STARTTLS"],
    onData(stream, session, done) {
      stream.on("data", chunk => { raw += chunk; });
      stream.on("end", done);
    },
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const address = server.server.address();
  assert.ok(address && typeof address !== "string");
  const transport = nodemailer.createTransport({ host: "127.0.0.1", port: address.port });
  const result = await transport.sendMail({
    ...message(validate(inquiry()).data), from: "test@example.org", to: "inbox@example.org",
  });
  assert.equal(result.accepted.length, 1);
  assert.match(raw, /Reply-To: eva@example.org/i);
  assert.match(raw, /Service: Nuru Massage/);
});
