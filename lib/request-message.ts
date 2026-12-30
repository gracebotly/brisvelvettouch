import { site } from "./site";

export const days = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "date", label: "Pick a date" },
] as const;
export const places = [
  { value: "studio", label: "Bri’s studio", words: "your studio" },
  { value: "home", label: "My place", words: "my place" },
] as const;

export type Service = (typeof site.services)[number];
export type Day = (typeof days)[number]["value"];
export type Time = (typeof site.times)[number]["value"];
export type Place = (typeof places)[number]["value"];
export type Request = {
  service: Service; name: string; day: Day; date: string; time: Time; place: Place; phone?: string;
};

// Dates are YYYY-MM-DD. UTC keeps the calendar day fixed in every time zone.
export function addDays(date: string, count: number) {
  const value = new Date(date + "T00:00:00Z");
  value.setUTCDate(value.getUTCDate() + count);
  return value.toISOString().slice(0, 10);
}

function spoken(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric", timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}

// `now` is today’s date, or "" while the page is still loading.
export function requestMessage(request: Request, now: string) {
  const { service, day, time, place } = request;
  const date = day === "date" ? request.date
    : now && (day === "today" ? now : addDays(now, 1));
  const when = date ? "on " + spoken(date) : day === "date" ? "on a day that works for you" : day;
  const name = request.name.trim();
  const phone = request.phone?.trim();
  return "Hi Bri, " + (name ? "I'm " + name + ". " : "")
    + "I'd like to request a " + service.label + " (" + service.length + ") " + when
    + " in the " + time + ", at " + places.find(option => option.value === place)!.words
    + ". Are you available?" + (phone ? " My phone number is " + phone + "." : "");
}
