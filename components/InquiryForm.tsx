"use client";

import { useActionState, useRef, useState, type SubmitEvent } from "react";
import { inquire } from "@/app/inquiry-action";
import { site, call, text } from "@/lib/site";
import { validate, failure, success, type Errors } from "@/lib/inquiry-validation";
import { Icon } from "./Icons";

export function InquiryForm({ emailEnabled }: { emailEnabled: boolean }) {
  const [native, action] = useActionState(inquire, undefined);
  const [errors, setErrors] = useState<Errors>(native?.errors ?? {});
  const [status, setStatus] = useState(native?.status ?? 0);
  const busy = useRef(false);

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
      form.querySelector<HTMLInputElement>('[name="' + first + '"]')?.focus();
      return;
    }
    busy.current = true;
    setStatus(100);
    try {
      const response = await fetch("/api/inquiries", { method: "POST", body: data });
      if (response.status === 200) {
        form.reset();
        setStatus(200);
      } else {
        setStatus(503);
      }
    } catch {
      setStatus(503);
    } finally {
      busy.current = false;
    }
  }

  return (
    <form action={emailEnabled ? action : undefined} onSubmit={send} noValidate>
      <fieldset disabled={status === 100}>
        <legend className="sr-only">Choose your massage</legend>
        <div className="choices">
          {site.services.map(({ value, label }) => (
            <label key={value}>
              <input className="sr-only" type="radio" name="service" value={value}
                required defaultChecked={native?.values?.service === value}
                onChange={() => {
                  if (status === 200) setStatus(0);
                  document.querySelector("#contact .actions")?.scrollIntoView({ block: "nearest" });
                }}
                aria-describedby={errors.service ? "service-error" : undefined} />
              <Icon name={value} />{label}<Icon name="arrow" /><Icon name="check" />
            </label>
          ))}
        </div>
        {errors.service && <p id="service-error">{errors.service}</p>}
        <p className="note">Questions about body to body massage? I’m happy to explain what each session includes before you decide.</p>
        <div id="contact">
          <h3>
            {site.services.map(s => (
              <span key={s.value} className={s.value}>Contact Bri about {s.label}</span>
            ))}
          </h3>
          <p>Call or text me at <a href={call}>{site.phone}</a> to discuss availability.</p>
          <div className="actions">
            <a className="button" href={call}><Icon name="phone" />Call Bri</a>
            <a className="button" href={text}><Icon name="text" />Text Bri</a>
          </div>
          {emailEnabled && (
            <div className="email">
              <p>I’ll email you personally to discuss a time and place that work for you.</p>
              {(["name", "email"] as const).map(field => (
                <label key={field}>
                  {field === "name" ? "Name" : "Email"}
                  <input name={field} type={field === "name" ? "text" : "email"}
                    required autoComplete={field} maxLength={field === "name" ? 100 : 254}
                    defaultValue={native?.values?.[field]} aria-invalid={!!errors[field]}
                    aria-describedby={errors[field] ? field + "-error" : undefined} />
                  {errors[field] && <span id={field + "-error"}>{errors[field]}</span>}
                </label>
              ))}
              <button className="button" type="submit">{status === 100 ? "Sending…" : "Send inquiry"}</button>
            </div>
          )}
          <p className="privacy">I’ll use your details only to respond to your inquiry and arrange your appointment.</p>
        </div>
      </fieldset>
      <p role="status" aria-live="polite">
        {status === 100 ? "Sending…" : status === 200 ? success : status >= 429 ? failure : ""}
      </p>
    </form>
  );
}
