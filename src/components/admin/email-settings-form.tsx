"use client";

import { useState, useTransition } from "react";
import { saveEmailSettings, sendTestEmail, type EmailSettingsInput } from "@/server/admin/actions";
import type { EmailSettingsView } from "@/server/admin/data";

const PORTS = { ssl: 465, starttls: 587 } as const;

/** The SMTP mailbox the website sends from, and who receives the notifications. */
export function EmailSettingsForm({ initial }: { initial: EmailSettingsView }) {
  const [values, setValues] = useState<EmailSettingsInput>({
    ...initial,
    password: "",
    to_emails: initial.to_emails.join(", "),
  });
  const [hasPassword, setHasPassword] = useState(initial.hasPassword);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState<"save" | "test" | null>(null);
  const [, start] = useTransition();

  const set = <K extends keyof EmailSettingsInput>(name: K, value: EmailSettingsInput[K]) => {
    setValues((v) => ({ ...v, [name]: value }));
    setMessage(null);
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  };

  /** Saves, then (for the test button) sends a test email with what was just saved. */
  const run = (mode: "save" | "test") => {
    setBusy(mode);
    setMessage(null);
    start(async () => {
      try {
        const saved = await saveEmailSettings(values);
        if (!saved.ok) {
          setErrors(saved.errors ?? {});
          setMessage({ tone: "error", text: saved.message });
          const first = Object.keys(saved.errors ?? {})[0];
          if (first) document.getElementById(`f-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        setErrors({});
        if (values.password) setHasPassword(true);
        setValues((v) => ({ ...v, password: "" }));
        if (mode === "save") {
          setMessage({ tone: "ok", text: values.enabled ? "Saved. Notifications are on." : "Saved. Notifications are switched off." });
          return;
        }
        const test = await sendTestEmail();
        setMessage(
          test.ok
            ? { tone: "ok", text: `Saved, and a test email was sent to ${values.to_emails}. Check the inbox and the spam folder.` }
            : { tone: "error", text: `Saved, but the test failed. ${test.message}` },
        );
      } catch {
        setMessage({ tone: "error", text: "Something went wrong. Please try again." });
      } finally {
        setBusy(null);
      }
    });
  };

  const input = (
    name: "host" | "port" | "username" | "password" | "from_name" | "from_email",
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
    help?: string,
  ) => (
    <div>
      <label htmlFor={`f-${name}`} className="label">
        {label}
      </label>
      <input
        id={`f-${name}`}
        className="field"
        value={String(values[name])}
        aria-invalid={Boolean(errors[name]) || undefined}
        onChange={(e) => set(name, e.target.value)}
        {...props}
      />
      <Hint error={errors[name]} help={help} />
    </div>
  );

  const check = (name: "enabled" | "notify_enquiries" | "notify_applications" | "notify_bookings", label: string) => (
    <label className="flex min-h-9 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        className="h-4.5 w-4.5 cursor-pointer accent-[#3f5a0e]"
        checked={values[name]}
        onChange={(e) => set(name, e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );

  return (
    <form
      noValidate
      className="space-y-5 pb-24"
      onSubmit={(e) => {
        e.preventDefault();
        run("save");
      }}
    >
      <section className="acard p-5 md:p-7">
        <h2 className="text-base font-medium">Mail server (SMTP)</h2>
        <p className="mt-1 text-sm text-stone">
          The business mailbox the website sends from. Your email provider lists these details under SMTP or outgoing mail settings.
        </p>
        <div className="mt-5 grid gap-x-5 gap-y-5 md:grid-cols-2">
          {input("host", "Server address", { placeholder: "smtp.yourprovider.com", autoComplete: "off", spellCheck: false })}
          <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4">
            <div>
              <label htmlFor="f-security" className="label">
                Encryption
              </label>
              <select
                id="f-security"
                className="field cursor-pointer"
                value={values.security}
                onChange={(e) => {
                  const security = e.target.value === "starttls" ? "starttls" : "ssl";
                  // Each kind has its usual port, so choosing one fills in the other.
                  setValues((v) => ({ ...v, security, port: PORTS[security] }));
                  setMessage(null);
                }}
              >
                <option value="ssl">SSL/TLS</option>
                <option value="starttls">STARTTLS</option>
              </select>
            </div>
            {input("port", "Port", { type: "number", min: 1, max: 65535, inputMode: "numeric" })}
          </div>
          {input("username", "Username", { placeholder: "hello@yourcompany.com", autoComplete: "off", spellCheck: false }, "Usually the full email address of the mailbox.")}
          {input(
            "password",
            "Password",
            { type: "password", autoComplete: "new-password", placeholder: hasPassword ? "Saved. Leave blank to keep it." : "" },
            "Stored encrypted and never shown again. Google and Microsoft mailboxes need an app password here.",
          )}
        </div>
      </section>

      <section className="acard p-5 md:p-7">
        <h2 className="text-base font-medium">From and to</h2>
        <div className="mt-5 grid gap-x-5 gap-y-5 md:grid-cols-2">
          {input(
            "from_email",
            "From email",
            { type: "email", placeholder: "hello@yourcompany.com", autoComplete: "off" },
            "Most providers only accept the mailbox's own address here.",
          )}
          {input("from_name", "From name", { placeholder: "Apps Solutions Tech" }, "The sender name shown in the inbox.")}
          <div className="md:col-span-2">
            <label htmlFor="f-to_emails" className="label">
              Send notifications to
            </label>
            <input
              id="f-to_emails"
              className="field"
              value={values.to_emails}
              placeholder="sales@yourcompany.com, hr@yourcompany.com"
              autoComplete="off"
              aria-invalid={Boolean(errors.to_emails) || undefined}
              onChange={(e) => set("to_emails", e.target.value)}
            />
            <Hint error={errors.to_emails} help="One address, or several separated by commas. Replying to a notification writes to the person who filled in the form." />
          </div>
        </div>
      </section>

      <section className="acard p-5 md:p-7">
        <h2 className="text-base font-medium">What to send</h2>
        <div className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-3">
          {check("notify_enquiries", "New enquiries")}
          {check("notify_applications", "New job applications")}
          {check("notify_bookings", "New bookings")}
        </div>
        <div className="mt-5 border-t border-rule pt-4">
          {check("enabled", "Email notifications are switched on")}
          <p className="mt-1 text-xs text-stone">
            When this is off nothing is sent. Submissions are always saved in the admin panel either way.
          </p>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-white/95 backdrop-blur lg:left-[15.5rem]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3 md:px-10">
          <button type="submit" disabled={busy !== null} className="abtn abtn-primary min-w-32">
            {busy === "save" ? "Saving" : "Save changes"}
          </button>
          <button type="button" disabled={busy !== null} className="abtn abtn-ghost" onClick={() => run("test")}>
            {busy === "test" ? "Sending test" : "Save and send test email"}
          </button>
          {message && (
            <p role="status" className={`min-w-0 text-sm ${message.tone === "ok" ? "text-moss" : "text-danger"}`}>
              {message.text}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}

function Hint({ error, help }: { error?: string; help?: string }) {
  if (error) {
    return (
      <p role="alert" className="mt-1.5 text-sm text-danger">
        {error}
      </p>
    );
  }
  return help ? <p className="mt-1.5 text-xs text-stone">{help}</p> : null;
}
