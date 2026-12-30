import test from "node:test";
import assert from "node:assert/strict";
import { SMTPServer } from "smtp-server";
import nodemailer from "nodemailer";
import { message, submit } from "../lib/mail";
import { validate, today } from "../lib/inquiry-validation";
import type { SaveResult } from "../lib/inquiry-protection";

function inquiry() {
  const form = new FormData();
  form.set("name", "  Éva O’Neil  ");
  form.set("email", "eva@example.org");
  form.set("service", "nuru");
  form.set("phone", "(240) 555-0100");
  form.set("date", today());
  form.set("time", "evening");
  return form;
}

test("validates names, service allowlist and email headers", () => {
  assert.equal(validate(inquiry()).data.name, "Éva O’Neil");
  for (const [field, invalid] of [
    ["service", "other"], ["name", "   "], ["name", "x".repeat(101)],
    ["email", "bad@"], ["email", "a".repeat(250) + "@example.org"],
    ["email", "test@example.org\r\nBcc:a@example.org"], ["name", "a\nb"],
    ["phone", "555-0100"], ["phone", "call me 2405550100"], ["date", "2020-01-01"],
    ["date", "2027-02-30"], ["date", ""], ["time", "midnight"],
  ] as const) {
    const form = inquiry();
    form.set(field, invalid);
    assert.ok(validate(form).errors[field]);
  }
});

test("succeeds when either saving or email works, and blocks repeats and bots", async t => {
  t.mock.method(console, "error", () => {});
  let sent = 0;
  const send = (result: SaveResult | "down", emailWorks: boolean, form = inquiry()) =>
    submit(form, new Headers(), {
      enabled: () => true,
      async save() { if (result === "down") throw Error(); return result; },
      async deliver() { if (!emailWorks) throw Error(); sent++; },
    });
  assert.equal((await send("saved", true)).status, 200);
  assert.equal((await send("saved", false)).status, 200);
  assert.equal((await send("down", true)).status, 200);
  assert.equal((await send("down", false)).status, 503);
  assert.equal(sent, 2);
  assert.equal((await send("duplicate", true)).status, 200);
  assert.equal((await send("limited", true)).status, 429);
  const bot = inquiry();
  bot.set("company", "Spam Inc");
  assert.equal((await send("saved", true, bot)).status, 200);
  assert.equal(sent, 2);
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
  assert.match(raw, /Phone: \(240\) 555-0100/);
  assert.match(raw, /Preferred time: Evening/);
});
