import nodemailer from "nodemailer";
import { site } from "./site";
import { save } from "./inquiry-protection";
import { validate, type Inquiry } from "./inquiry-validation";

export function mailEnabled() {
  return ["SUPABASE_URL", "SUPABASE_SECRET_KEY", "RESEND_API_KEY",
    "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL"]
    .every(key => Boolean(process.env[key]?.trim()));
}

export function message(data: Inquiry) {
  const label = (options: readonly { value: string; label: string }[], value: string) =>
    options.find(option => option.value === value)!.label;
  return {
    from: process.env.CONTACT_FROM_EMAIL,
    to: process.env.CONTACT_TO_EMAIL,
    replyTo: data.email,
    subject: "New inquiry | Bri’s Velvet Touch",
    text: [
      "Service: " + label(site.services, data.service),
      "Name: " + data.name,
      "Phone: " + data.phone,
      "Email: " + data.email,
      "Preferred date: " + data.date,
      "Preferred time: " + label(site.times, data.time),
    ].join("\n"),
  };
}

async function deliver(data: Inquiry) {
  const transport = nodemailer.createTransport({
    host: "smtp.resend.com", port: 465, secure: true,
    auth: { user: "resend", pass: process.env.RESEND_API_KEY },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  const result = await transport.sendMail(message(data));
  if (!result.accepted.length) throw new Error("Delivery unavailable");
}

const delivery = { enabled: mailEnabled, save, deliver };

export async function submit(form: FormData, headers: Headers, provider = delivery) {
  // Hidden field that people never see. Bots fill it in and get a normal-looking reply.
  if (form.get("company")) return { status: 200 };
  const { data, errors } = validate(form);
  if (Object.keys(errors).length) return { status: 422, errors };
  if (!provider.enabled()) return { status: 503 };
  const ip = headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "local";

  // One working channel is enough to succeed. Logs never include inquiry details.
  let saved = false;
  try {
    const result = await provider.save(ip, data);
    if (result === "limited") return { status: 429 };
    if (result === "duplicate") return { status: 200 };
    saved = true;
  } catch {
    console.error("Inquiry could not be saved to Supabase.");
  }
  try {
    await provider.deliver(data);
    return { status: 200 };
  } catch {
    console.error("Inquiry email alert could not be sent.");
  }
  return { status: saved ? 200 : 503 };
}
