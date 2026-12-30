"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { site, emailLink, textLink } from "@/lib/site";
import { today } from "@/lib/inquiry-validation";
import {
  addDays, clock, days, halves, hours, minutes, places, requestMessage, toTime,
  type Day, type Half, type Minute, type Place, type Service,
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
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [day, setDay] = useState<Day>("tomorrow");
  const [date, setDate] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState<Minute>("00");
  const [half, setHalf] = useState<Half>("PM");
  const [place, setPlace] = useState<Place>("studio");
  const [channel, setChannel] = useState<Channel>("text");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<"name" | "date" | "time" | "past">();
  const [copied, setCopied] = useState<{ message: string; ok: boolean }>();
  const panel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const cards = useRef<Partial<Record<Service["value"], HTMLButtonElement | null>>>({});
  const nameInput = useRef<HTMLInputElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  const hourInput = useRef<HTMLSelectElement>(null);
  // The page is prerendered, so today’s date is only known in the browser.
  const now = useSyncExternalStore(never, today, () => "");

  const byEmail = channel === "email";
  const time = toTime(hour, minute, half);
  const chosen = site.services.find(option => option.value === service)!;
  const message = requestMessage({
    service: chosen, name, day, date, time, place, phone: byEmail ? phone : undefined,
  }, now);
  const link = byEmail ? emailLink(message) : textLink(message);
  const latest = now && addDays(now, 365);
  // Hidden again as soon as any detail changes, so an old copy is never sent by mistake.
  const result = copied?.message === message ? copied : undefined;

  const badTime = error === "time" || error === "past";

  // Bring the form into view, and tell screen readers which service it is for.
  useEffect(() => {
    if (!open) return;
    title.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
  }, [open, service]);

  function choose(value: Service["value"]) {
    setOpen(!open || value !== service);
    setService(value);
  }

  function close() {
    setOpen(false);
    cards.current[service]?.focus();
  }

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
    const isToday = day === "today" || (day === "date" && date === now);
    if (!time || (isToday && time <= clock())) {
      setError(time ? "past" : "time");
      hourInput.current?.focus();
      return false;
    }
    setError(undefined);
    return true;
  }

  function openApp(event: MouseEvent) {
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
      <div className="cards">
        {site.services.map(option => {
          const selected = open && option.value === service;
          return (
            <article key={option.value} className={selected ? "card selected" : "card"}>
              <Icon name={option.value} />
              <h3>{option.label}</h3>
              <p className="price">From {option.price} · {option.length}</p>
              <p className="description">{option.description}</p>
              <button className="button" type="button" aria-expanded={selected} aria-controls="contact"
                aria-label={(selected ? "Selected: " : "Request ") + option.label}
                ref={element => { cards.current[option.value] = element; }}
                onClick={() => choose(option.value)}>
                {selected ? <><Icon name="check" />Selected</> : "Request"}
              </button>
            </article>
          );
        })}
      </div>
      <div id="contact" ref={panel} hidden={!open}>
        <div className="heading">
          <h3 ref={title} tabIndex={-1}>Request {chosen.label}</h3>
          <button className="close" type="button" aria-label="Close the form" onClick={close}><Icon name="close" /></button>
        </div>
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
        <fieldset>
          <legend>Time</legend>
          <div className="time">
            <div className="field">
              <select ref={hourInput} aria-label="Hour" value={hour}
                onChange={event => { setHour(event.target.value); setError(undefined); }}
                aria-invalid={badTime} aria-describedby={badTime ? "time-error" : undefined}>
                <option value="" disabled>Hour</option>
                {hours.map(value => <option key={value}>{value}</option>)}
              </select>
            </div>
            <Choices legend="Minutes" name="minute" className="choices" options={minutes} value={minute}
              onChange={value => { setMinute(value); setError(undefined); }} />
            <Choices legend="AM or PM" name="half" className="choices" options={halves} value={half}
              onChange={value => { setHalf(value); setError(undefined); }} />
          </div>
          {badTime && (
            <p className="time-error" id="time-error">
              {error === "past" ? "That time has passed. Choose a later one." : "Please choose an hour."}
            </p>
          )}
        </fieldset>
        <Choices legend="Where" name="place" className="chips" options={places} value={place} onChange={setPlace} />
        <div className="bubble">
          <p><span className="sr-only">Your message: </span>{message}</p>
          <button type="button" onClick={copy} title="Copy message"
            aria-label={result?.ok ? "Message copied" : "Copy message"}>
            <Icon name={result?.ok ? "check" : "copy"} />
          </button>
        </div>
        <p className="copied" aria-live="polite">
          {result && (result.ok ? "Copied" : "Select the message to copy it.")}
        </p>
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
        <a className="button on-touch" href={link} onClick={openApp}>
          {byEmail ? "Email my request" : "Text my request"}
        </a>
        {/* Computers may have no app set up, so say where to paste the message instead. */}
        <p className="paste on-computer">
          {byEmail
            ? <>Paste it in an email to <strong>{site.email}</strong><br />or <a href={link} onClick={openApp}>open my email app</a></>
            : <>Paste it in a text to <strong>{site.phone}</strong></>}
        </p>
      </div>
    </div>
  );
}
