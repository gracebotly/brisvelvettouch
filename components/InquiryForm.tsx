"use client";

import { useActionState, useEffect, useRef, useState, type SubmitEvent } from "react";
import { inquire } from "@/app/inquiry-action";
import { site, emailLink, emailMessage, textLink, textMessage } from "@/lib/site";
import { validate, today, failure, limited, success, type Errors } from "@/lib/inquiry-validation";
import { Icon } from "./Icons";

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", maxLength: 100 },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", maxLength: 30 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254 },
] as const;

export function InquiryForm({ emailEnabled }: { emailEnabled: boolean }) {
  const [native, action] = useActionState(inquire, undefined);
  const [errors, setErrors] = useState<Errors>(native?.errors ?? {});
  const [status, setStatus] = useState(native?.status ?? 0);
  const [open, setOpen] = useState(Boolean(native && native.status !== 200));
  const [minDate, setMinDate] = useState<string>();
  const [copied, setCopied] = useState("");
  const busy = useRef(false);
  const message = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status === 200 || status === 429 || status === 503) {
      message.current?.scrollIntoView({ block: "center" });
    }
  }, [status]);

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const { errors } = validate(data);
    setErrors(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      setStatus(422);
      form.querySelector<HTMLElement>('[name="' + first + '"]')?.focus();
      return;
    }
    busy.current = true;
    setStatus(100);
    try {
      const response = await fetch("/api/inquiries", { method: "POST", body: data });
      if (response.status === 200) {
        form.reset();
        setOpen(false);
      }
      setStatus(response.status === 200 || response.status === 429 ? response.status : 503);
    } catch {
      setStatus(503);
    } finally {
      busy.current = false;
    }
  }

  async function copy(message: string) {
    try {
      await navigator.clipboard.writeText(message);
      setCopied("Copied");
    } catch {
      setCopied("Select the message above to copy it.");
    }
  }

  const error = (name: keyof Errors) =>
    errors[name] && <span id={name + "-error"}>{errors[name]}</span>;
  const describe = (name: keyof Errors) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? name + "-error" : undefined,
  });

  return (
    <form action={emailEnabled ? action : undefined} onSubmit={send} noValidate
      onInput={event => {
        const { name } = event.target as HTMLInputElement;
        if (name in errors) setErrors({ ...errors, [name]: undefined });
      }}>
      <fieldset disabled={status === 100}>
        <legend className="sr-only">Choose your massage</legend>
        <div className="choices">
          {site.services.map(({ value, short }, index) => (
            <label key={value}>
              <input className="sr-only" type="radio" name="service" value={value} required
                defaultChecked={native?.values?.service ? native.values.service === value : index === 0}
                onChange={() => {
                  if (status === 200) setStatus(0);
                  setCopied("");
                }}
                aria-describedby={errors.service ? "service-error" : undefined} />
              {short}<span className="sr-only"> Massage</span>
            </label>
          ))}
        </div>
        {errors.service && <p id="service-error">{errors.service}</p>}
        <div id="contact">
          {site.services.map(service => (
            <div key={service.value} className={"service " + service.value}>
              <div className="heading">
                <h3>{service.label}</h3>
                <p className="price">From {service.price} · {service.length}</p>
              </div>
              <p className="description">{service.description}</p>
            </div>
          ))}
          {emailEnabled && (
            <details className="request" open={open}
              onToggle={event => {
                setOpen(event.currentTarget.open);
                setMinDate(today());
              }}>
              <summary className="button">Request appointment</summary>
              <div className="email">
                {fields.map(({ name, label, ...input }) => (
                  <label key={name}>
                    {label}
                    <input {...input} name={name} required
                      defaultValue={native?.values?.[name]} {...describe(name)} />
                    {error(name)}
                  </label>
                ))}
                <div className="when">
                  <label>
                    Preferred date
                    <input name="date" type="date" required min={minDate}
                      defaultValue={native?.values?.date} {...describe("date")} />
                    {error("date")}
                  </label>
                  <label>
                    Preferred time
                    <select name="time" required defaultValue={native?.values?.time ?? ""} {...describe("time")}>
                      <option value="" disabled>Choose</option>
                      {site.times.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                    </select>
                    {error("time")}
                  </label>
                </div>
                <div className="trap" aria-hidden="true">
                  <label>Company<input name="company" type="text" tabIndex={-1} autoComplete="off" /></label>
                </div>
                <button className="button" type="submit">{status === 100 ? "Sending…" : "Send request"}</button>
                <p className="hint">This is a request, not a confirmed booking. I’ll only use your details to reply.</p>
              </div>
            </details>
          )}
          {site.services.map(service => {
            const options = [
              // The email option steps aside if the built-in form is ever switched on.
              ...(emailEnabled ? [] : [{
                icon: "email", label: "Request by email", style: "button",
                to: site.email, intro: "Email this to", message: emailMessage(service),
                link: emailLink(emailMessage(service)),
              } as const]),
              {
                icon: "text", label: "Text Bri", style: "button outline",
                to: site.phone, intro: "Text this to", message: textMessage(service),
                link: textLink(textMessage(service)),
              } as const,
            ];
            return (
              <div key={service.value} className={"service reach " + service.value}>
                {options.map(({ icon, label, style, to, intro, message, link }) => (
                  <div key={icon} className={"by-" + icon}>
                    {/* Phones and tablets: opens the app with the message written. */}
                    <a className={style + " open-app"} href={link}><Icon name={icon} />{label}</a>
                    {/* Computers may have no app set up, so show the message to copy instead. */}
                    <details className="copy-panel" name="reach" onToggle={() => setCopied("")}>
                      <summary className={style}><Icon name={icon} />{label}</summary>
                      <p>{intro} <strong>{to}</strong></p>
                      <p className="template">{message}</p>
                      <button className="button outline" type="button" onClick={() => copy(message)}>Copy message</button>
                      {icon === "email" && <p className="app-link"><a href={link}>Open my email app</a></p>}
                      <p aria-live="polite">{copied}</p>
                    </details>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </fieldset>
      <p ref={message} role="status" aria-live="polite">
        {status === 100 ? "Sending…" : status === 200 ? success
          : status === 429 ? limited : status === 503 ? failure : ""}
      </p>
    </form>
  );
}
