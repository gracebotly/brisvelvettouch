import { site } from "./site";

export type Inquiry = { service: string; name: string; email: string };
export type Errors = Partial<Record<keyof Inquiry, string>>;
export const success = "Thank you. I’ll email you about availability. We’ll confirm your appointment together.";
export const failure = "I couldn’t send your inquiry. Please try again.";

export function validate(form: FormData) {
  const read = (key: keyof Inquiry) => {
    const values = form.getAll(key);
    const value = values[0];
    return values.length === 1 && typeof value === "string" && !/[\r\n\0]/.test(value)
      ? value.trim() : "";
  };
  const service = read("service");
  const name = read("name");
  const email = read("email");
  const errors: Errors = {};
  if (!site.services.some(option => option.value === service)) errors.service = "Choose a massage to continue.";
  if (!name || name.length > 100) errors.name = "Please enter your name.";
  if (email.length > 254 || !/^[\w.!#$%&'*+/=?^`{|}~^-]+@[\w-]+(?:\.[\w-]+)+$/.test(email)
    || email.startsWith(".") || email.includes("..") || email.includes(".@")) {
    errors.email = "Enter a valid email address.";
  }
  return { data: { service, name, email }, errors };
}
