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

// Start times offered, every 30 minutes. Change these two hours to change the list.
const firstHour = 9; // 9:00 AM
const lastHour = 21; // 9:00 PM
export const slots = Array.from({ length: (lastHour - firstHour) * 2 + 1 }, (_, index) => {
  const hour = firstHour + Math.floor(index / 2);
  const minutes = index % 2 ? "30" : "00";
  return {
    value: String(hour).padStart(2, "0") + ":" + minutes,
    label: (hour % 12 || 12) + ":" + minutes + (hour < 12 ? " AM" : " PM"),
  };
});

// The time right now where Bri is, as HH:MM.
export function clock() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/New_York", hour: "2-digit", minute: "2-digit",
  }).format(new Date());
}

export type Service = (typeof site.services)[number];
export type Day = (typeof days)[number]["value"];
export type Place = (typeof places)[number]["value"];
export type Request = {
  service: Service; name: string; day: Day; date: string; time: string; place: Place; phone?: string;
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
    + "I'd like to request a " + service.label + " (" + service.length + ") at "
    + places.find(option => option.value === place)!.words + " " + when
    + " at " + (slots.find(option => option.value === time)?.label ?? "a time that works for you")
    + ". Are you available?" + (phone ? " My phone number is " + phone + "." : "");
}
