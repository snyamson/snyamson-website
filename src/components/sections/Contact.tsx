"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import type { Contact as ContactData } from "@/lib/queries";

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent" }
  | { state: "error"; message: string };

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="field-error">
      {children}
    </p>
  );
}

export function Contact({ contact }: { contact: ContactData }) {
  const formId = useId();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const select = useRef<HTMLSelectElement>(null);

  /* A "Discuss a project" button on a service preselects the matching type. */
  useEffect(() => {
    const pick = (event: Event) => {
      const title = (event as CustomEvent<string>).detail;
      if (select.current) {
        select.current.value = contact.projectTypes.includes(title) ? title : "";
      }
    };
    addEventListener("pick-service", pick);
    return () => removeEventListener("pick-service", pick);
  }, [contact.projectTypes]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setStatus({ state: "sending" });
    setErrors({});

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        errors?: Record<string, string>;
      };

      if (response.ok && payload.ok) {
        form.reset();
        setStatus({ state: "sent" });
        return;
      }

      if (payload.errors) setErrors(payload.errors);
      setStatus({
        state: "error",
        message:
          payload.error ??
          "Some details need another look — see the notes above.",
      });
    } catch {
      setStatus({
        state: "error",
        message: "Network error. Please try again, or email me directly.",
      });
    }
  }

  const sending = status.state === "sending";

  return (
    <section id="contact" className="wrap">
      <div className="openc">
        <div>
          <div className="label">Contact</div>
          <h2>{contact.heading}</h2>
        </div>
        <div>
          <p>{contact.blurb}</p>
          <form onSubmit={onSubmit} noValidate>
            {/* Honeypot: off-screen and out of the tab order. */}
            <div className="hp" aria-hidden>
              <label htmlFor={`${formId}-company`}>Company</label>
              <input id={`${formId}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <div>
              <input
                id={`${formId}-name`}
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Your name"
                aria-label="Your name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${formId}-name-error` : undefined}
              />
              <FieldError id={`${formId}-name-error`}>{errors.name}</FieldError>
            </div>
            <div>
              <input
                id={`${formId}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Your email"
                aria-label="Your email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? `${formId}-email-error` : undefined}
              />
              <FieldError id={`${formId}-email-error`}>{errors.email}</FieldError>
            </div>
            <select ref={select} name="projectType" defaultValue="" aria-label="Project type">
              <option value="" disabled>
                Project type
              </option>
              {contact.projectTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <div>
              <textarea
                name="message"
                rows={5}
                required
                placeholder="Tell me about your project — what decision does the data have to support?"
                aria-label="Tell me about your project"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? `${formId}-message-error` : undefined}
              />
              <FieldError id={`${formId}-message-error`}>{errors.message}</FieldError>
            </div>
            <button type="submit" className="btn" disabled={sending}>
              {sending ? "Sending…" : contact.submitLabel}
            </button>
            <p role="status" aria-live="polite" className="note">
              {status.state === "sent"
                ? "Thank you — your message is on its way. I reply within two working days."
                : status.state === "error"
                  ? status.message
                  : ""}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
