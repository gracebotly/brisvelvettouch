import nodemailer from "nodemailer";
import { site } from "./site";
import { reserve } from "./inquiry-protection";
import { validate, type Inquiry } from "./inquiry-validation";

export function mailEnabled() {
  return ["INQUIRY_FROM", "INQUIRY_TO", "SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD",
    "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "INQUIRY_SECRET"]
    .every(key => Boolean(process.env[key]?.trim()));
}

export function message(data: Inquiry) {
  return {
    from: process.env.INQUIRY_FROM,
    to: process.env.INQUIRY_TO,
    replyTo: data.email,
    subject: "New inquiry | Bri’s Velvet Touch",
    text: [
      "Service: " + site.services.find(s => s.value === data.service)!.label,
      "Name: " + data.name,
      "Email: " + data.email,
    ].join("\n"),
  };
}

async function deliver(data: Inquiry) {
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465, requireTLS: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  const result = await transport.sendMail(message(data));
  if (!result.accepted.length) throw new Error("Delivery unavailable");
}

const delivery = { enabled: mailEnabled, reserve, deliver };

export async function submit(form: FormData, headers: Headers, provider = delivery) {
  const { data, errors } = validate(form);
  if (Object.keys(errors).length) return { status: 422, errors };
  if (!provider.enabled()) return { status: 503 };
  const ip = headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "local";
  try {
    const release = await provider.reserve(ip, data);
    if (!release) return { status: 429 };
    try {
      await provider.deliver(data);
      return { status: 200 };
    } catch {
      await release();
    }
  } catch {
    // Neither provider errors nor inquiry details belong in application logs.
  }
  return { status: 503 };
}
