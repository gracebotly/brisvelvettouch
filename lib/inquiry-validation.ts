import { site } from "./site";

export type Inquiry = {
  service: string; name: string; phone: string; email: string; date: string; time: string;
};
export type Errors = Partial<Record<keyof Inquiry, string>>;
export const success = "Thank you. Bri will contact you to confirm availability.";
export const failure = "I couldn’t send your inquiry. Please try again, or call or text me.";
export const limited = "You’ve sent several inquiries. Please call or text me instead.";

// Calendar date in Bri’s time zone, as YYYY-MM-DD.
export function today() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find(part => part.type === type)!.value;
  return get("year") + "-" + get("month") + "-" + get("day");
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  const days = (date.getTime() - Date.parse(today() + "T00:00:00Z")) / 86400000;
  return days >= 0 && days <= 365;
}

export function validate(form: FormData) {
  const read = (key: keyof Inquiry) => {
    const values = form.getAll(key);
    const value = values[0];
    return values.length === 1 && typeof value === "string" && !/[\r\n\0]/.test(value)
      ? value.trim() : "";
  };
  const service = read("service");
  const name = read("name");
  const phone = read("phone");
  const email = read("email");
  const date = read("date");
  const time = read("time");
  const errors: Errors = {};
  const digits = phone.replace(/\D/g, "").length;
  if (!site.services.some(option => option.value === service)) errors.service = "Choose a massage to continue.";
  if (!name || name.length > 100) errors.name = "Please enter your name.";
  if (phone.length > 30 || digits < 10 || digits > 15 || !/^[\d\s().+-]+$/.test(phone)) {
    errors.phone = "Enter a valid phone number with area code.";
  }
  if (email.length > 254 || !/^[\w.!#$%&'*+/=?^`{|}~^-]+@[\w-]+(?:\.[\w-]+)+$/.test(email)
    || email.startsWith(".") || email.includes("..") || email.includes(".@")) {
    errors.email = "Enter a valid email address.";
  }
  if (!validDate(date)) errors.date = "Choose a date from today onward, within one year.";
  if (!site.times.some(option => option.value === time)) errors.time = "Choose a time of day.";
  return { data: { service, name, phone, email, date, time }, errors };
}
