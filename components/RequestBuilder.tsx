"use client";

import { useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { site, emailLink, textLink } from "@/lib/site";
import { today } from "@/lib/inquiry-validation";
import {
  addDays, days, places, requestMessage, type Day, type Place, type Service, type Time,
} from "@/lib/request-message";
import { Icon } from "./Icons";

const channels = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
] as const;
type Channel = (typeof channels)[number]["value"];

function Choices<T extends string>({ legend, name, options, value, onChange, className, icons }: {
  legend: string; name: string; value: T; className: string; icons?: boolean;
  options: readonly { value: T; label: string }[]; onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className={className === "chips" ? undefined : "sr-only"}>{legend}</legend>
      <div className={className}>
        {options.map(option => (
          <label key={option.value}>
            <input className="sr-only" type="radio" name={name} value={option.value}
              checked={value === option.value} onChange={() => onChange(option.value)} />
            {icons && <Icon name={option.value as Channel} />}{option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const never = () => () => {};

export function RequestBuilder() {
  const [service, setService] = useState<Service["value"]>("sensual");
  const [name, setName] = useState("");
  const [day, setDay] = useState<Day>("tomorrow");
  const [date, setDate] = useState("");
  const [time, setTime] = useState<Time>("evening");
  const [place, setPlace] = useState<Place>("studio");
  const [channel, setChannel] = useState<Channel>("text");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<"name" | "date">();
  const [copied, setCopied] = useState<{ message: string; ok: boolean }>();
  const nameInput = useRef<HTMLInputElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  // The page is prerendered, so today’s date is only known in the browser.
  const now = useSyncExternalStore(never, today, () => "");

  const byEmail = channel === "email";
  const message = requestMessage({
    service: site.services.find(option => option.value === service)!,
    name, day, date, time, place, phone: byEmail ? phone : undefined,
  }, now);
  const link = byEmail ? emailLink(message) : textLink(message);
  const latest = now && addDays(now, 365);
  // Hidden again as soon as any detail changes, so an old copy is never sent by mistake.
  const result = copied?.message === message ? copied : undefined;

  function ready() {
    if (!name.trim()) {
      setError("name");
      nameInput.current?.focus();
      return false;
    }
    if (day === "date" && (!date || date < now || date > latest)) {
      setError("date");
      dateInput.current?.focus();
      return false;
    }
    setError(undefined);
    return true;
  }

  function open(event: MouseEvent) {
    if (!ready()) event.preventDefault();
  }

  async function copy() {
    if (!ready()) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied({ message, ok: true });
    } catch {
      setCopied({ message, ok: false });
    }
  }

  return (
    <div className="builder">
      <Choices legend="Choose your massage" name="service" className="choices"
        options={site.services.map(({ value, short }) => ({ value, label: short }))}
        value={service} onChange={setService} />
      <div id="contact">
        {site.services.map(option => (
          <div key={option.value} hidden={option.value !== service}>
            <div className="heading">
              <h3>{option.label}</h3>
              <p className="price">From {option.price} · {option.length}</p>
            </div>
            <p className="description">{option.description}</p>
          </div>
        ))}
        <label className="field">
          Your name
          <input ref={nameInput} type="text" autoComplete="given-name" maxLength={60} value={name}
            onChange={event => { setName(event.target.value); setError(undefined); }}
            aria-invalid={error === "name"} aria-describedby={error === "name" ? "name-error" : undefined} />
          {error === "name" && <span id="name-error">Please enter your name.</span>}
        </label>
        <Choices legend="Day" name="day" className="chips" options={days} value={day}
          onChange={value => { setDay(value); setError(undefined); }} />
        {day === "date" && (
          <label className="field">
            <span className="sr-only">Preferred date</span>
            <input ref={dateInput} type="date" min={now} max={latest} value={date}
              onChange={event => { setDate(event.target.value); setError(undefined); }}
              aria-invalid={error === "date"} aria-describedby={error === "date" ? "date-error" : undefined} />
            {error === "date" && <span id="date-error">Pick a date from today onward.</span>}
          </label>
        )}
        <Choices legend="Time" name="time" className="chips" options={site.times} value={time} onChange={setTime} />
        <Choices legend="Where" name="place" className="chips" options={places} value={place} onChange={setPlace} />
        <p className="bubble"><span className="sr-only">Your message: </span>{message}</p>
        <Choices legend="Send by" name="channel" className="choices" icons options={channels}
          value={channel} onChange={setChannel} />
        {byEmail && (
          <label className="field">
            Phone number (optional)
            <input type="tel" autoComplete="tel" maxLength={30} value={phone}
              onChange={event => setPhone(event.target.value)} />
          </label>
        )}
        {/* Phones and tablets: opens the app with the finished message. */}
        <a className="button on-touch" href={link} onClick={open}>
          {byEmail ? "Email my request" : "Text my request"}
        </a>
        {/* Computers may have no app set up, so copy the message instead. */}
        <button className="button on-computer" type="button" onClick={copy}>Copy my request</button>
        <div className="sent on-computer" aria-live="polite">
          {result && (
            <p>
              {result.ok ? "Copied. " : "Select the message above to copy it. "}
              {byEmail ? "Email" : "Text"} it to <strong>{byEmail ? site.email : site.phone}</strong>
            </p>
          )}
          {result && byEmail && <p><a href={link}>Open my email app</a></p>}
        </div>
      </div>
    </div>
  );
}
