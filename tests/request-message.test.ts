import test from "node:test";
import assert from "node:assert/strict";
import { site } from "../lib/site";
import { addDays, clock, requestMessage, toTime, type Request } from "../lib/request-message";

const base: Request = {
  service: site.services[0], name: " Sam ", day: "tomorrow", date: "", time: "19:00", place: "studio",
};

test("writes the finished message", () => {
  assert.equal(requestMessage(base, "2026-12-31"),
    "Hi Bri, I'm Sam. I'd like to request a Sensual Massage (1 hour) at your studio on Friday, January 1 at 7:00 PM. Are you available?");
  assert.equal(requestMessage({
    ...base, service: site.services[1], day: "date", date: "2027-02-14", time: "09:30", place: "home", phone: "240-555-0100",
  }, "2026-12-31"),
    "Hi Bri, I'm Sam. I'd like to request a Nuru Massage (1 hour) at my place on Sunday, February 14 at 9:30 AM. Are you available? My phone number is 240-555-0100.");
});

test("stays readable before the page has loaded and before details are added", () => {
  assert.match(requestMessage({ ...base, name: "" }, ""), /^Hi Bri, I'd like to request a Sensual Massage \(1 hour\) at your studio tomorrow at 7:00 PM/);
  assert.match(requestMessage({ ...base, day: "date" }, "2026-12-31"), /on a day that works for you/);
});

test("converts 12-hour choices and reads the clock as HH:MM", () => {
  assert.deepEqual([
    toTime("12", "00", "AM"), toTime("12", "30", "PM"), toTime("7", "30", "PM"), toTime("9", "00", "AM"), toTime("", "00", "PM"),
  ], ["00:00", "12:30", "19:30", "09:00", ""]);
  assert.match(requestMessage({ ...base, time: "12:30" }, "2026-12-31"), / at 12:30 PM\./);
  assert.match(requestMessage({ ...base, time: "00:00" }, "2026-12-31"), / at 12:00 AM\./);
  assert.match(clock(), /^([01]\d|2[0-3]):[0-5]\d$/);
  assert.match(requestMessage({ ...base, time: "" }, "2026-12-31"), /at a time that works for you\. Are you available\?$/);
});

test("adds days across months, years and leap days", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
});
