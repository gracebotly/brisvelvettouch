import test from "node:test";
import assert from "node:assert/strict";
import { site } from "../lib/site";
import { addDays, requestMessage, type Request } from "../lib/request-message";

const base: Request = {
  service: site.services[0], name: " Sam ", day: "tomorrow", date: "", time: "evening", place: "studio",
};

test("writes the finished message", () => {
  assert.equal(requestMessage(base, "2026-12-31"),
    "Hi Bri, I'm Sam. I'd like to request a Sensual Massage (1 hour) on Friday, January 1 in the evening, at your studio. Are you available?");
  assert.equal(requestMessage({
    ...base, service: site.services[1], day: "date", date: "2027-02-14", time: "morning", place: "home", phone: "240-555-0100",
  }, "2026-12-31"),
    "Hi Bri, I'm Sam. I'd like to request a Nuru Massage (1 hour) on Sunday, February 14 in the morning, at my place. Are you available? My phone number is 240-555-0100.");
});

test("stays readable before the page has loaded and before details are added", () => {
  assert.match(requestMessage({ ...base, name: "" }, ""), /^Hi Bri, I'd like to request a Sensual Massage \(1 hour\) tomorrow in the evening/);
  assert.match(requestMessage({ ...base, day: "date" }, "2026-12-31"), /on a day that works for you/);
});

test("adds days across months, years and leap days", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
});
