import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { after } from "next/server";
import nodemailer from "nodemailer";
import { site } from "@/lib/site";
import { env } from "./env";
import { getSupabase } from "./supabase";

/**
 * Email notifications to the team.
 *
 * The SMTP mailbox and the recipients are set in the admin panel
 * (/admin/settings/email) and stored in the one-row email_settings table.
 * When a visitor sends an enquiry, a job application or a booking, the form
 * action calls notifyTeam(). The email goes out after the visitor has their
 * answer, so a slow or broken mail server never delays or fails a form.
 */

export interface EmailSettings {
  enabled: boolean;
  host: string;
  port: number;
  /** "ssl": encrypted from the first byte (port 465). "starttls": upgraded after connecting (port 587). */
  security: "ssl" | "starttls";
  username: string;
  password: string;
  from_name: string;
  from_email: string;
  to_emails: string[];
  notify_enquiries: boolean;
  notify_applications: boolean;
  notify_bookings: boolean;
}

export const EMAIL_DEFAULTS: EmailSettings = {
  enabled: false,
  host: "",
  port: 465,
  security: "ssl",
  username: "",
  password: "",
  from_name: site.name,
  from_email: "",
  to_emails: [],
  notify_enquiries: true,
  notify_applications: true,
  notify_bookings: true,
};

/* ------------------------------------------------------------------ */
/* The mailbox password is encrypted before it is stored               */
/* ------------------------------------------------------------------ */

// The key is derived from the Supabase secret key, like the admin session key.
// A copy of the database alone is therefore not enough to read the password.
const key = () => createHash("sha256").update(`email-settings:${env.supabaseSecretKey}`).digest();

export function sealSecret(plain: string): string {
  if (!plain) return "";
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

/** Returns "" when the value cannot be read, e.g. after the Supabase secret key was rotated. */
function openSecret(sealed: string): string {
  const [version, iv, tag, data] = sealed.split(".");
  if (version !== "v1" || !iv || !tag || !data) return "";
  try {
    const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

/**
 * The saved settings, or the defaults when nothing has been saved yet.
 * Throws when the table cannot be read (most often: supabase/updates/email-settings.sql was not run).
 */
export async function loadEmailSettings(): Promise<EmailSettings> {
  const db = getSupabase();
  if (!db) throw new Error("Supabase is not configured.");
  const { data, error } = await db.from("email_settings").select("*").limit(1);
  if (error) throw new Error(error.message);
  const row = data?.[0] as (Partial<EmailSettings> & { password?: string }) | undefined;
  if (!row) return EMAIL_DEFAULTS;
  return {
    enabled: row.enabled === true,
    host: row.host ?? "",
    port: Number(row.port) || 465,
    security: row.security === "starttls" ? "starttls" : "ssl",
    username: row.username ?? "",
    password: openSecret(row.password ?? ""),
    from_name: row.from_name ?? "",
    from_email: row.from_email ?? "",
    to_emails: Array.isArray(row.to_emails) ? row.to_emails : [],
    notify_enquiries: row.notify_enquiries !== false,
    notify_applications: row.notify_applications !== false,
    notify_bookings: row.notify_bookings !== false,
  };
}

/** True when there is enough to attempt a send. */
export const canSend = (s: EmailSettings) =>
  Boolean(s.host && s.username && s.password && s.from_email && s.to_emails.length > 0);

/* ------------------------------------------------------------------ */
/* Sending                                                             */
/* ------------------------------------------------------------------ */

export interface Notice {
  subject: string;
  /** One sentence above the details. */
  intro: string;
  /** Label and value pairs. Empty values are left out. */
  rows: [label: string, value: string][];
  /** A longer piece of text shown under the details, e.g. the visitor's message. */
  long?: { label: string; text: string };
  /** Button to the record in the admin panel. */
  link?: { label: string; href: string };
  /** Replying to the email writes to this address (the visitor). */
  replyTo?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

/** Sends one email. Throws with the mail server's own message when it fails. */
export async function deliver(s: EmailSettings, notice: Notice): Promise<void> {
  const rows = notice.rows.filter(([, value]) => value);
  const plain = [
    notice.intro,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(notice.long?.text ? ["", `${notice.long.label}:`, notice.long.text] : []),
    ...(notice.link ? ["", `${notice.link.label}: ${notice.link.href}`] : []),
  ].join("\n");

  const cell = "padding:6px 0;vertical-align:top;font-size:14px;line-height:1.5";
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1b1c18;max-width:600px">
<p style="font-size:15px;line-height:1.5;margin:0 0 16px">${escapeHtml(notice.intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%">
${rows
  .map(
    ([label, value]) =>
      `<tr><td style="${cell};color:#6b6d63;width:130px;padding-right:16px">${escapeHtml(label)}</td><td style="${cell}">${escapeHtml(value)}</td></tr>`,
  )
  .join("\n")}
</table>
${
  notice.long?.text
    ? `<p style="font-size:14px;color:#6b6d63;margin:20px 0 6px">${escapeHtml(notice.long.label)}</p>
<p style="font-size:14px;line-height:1.6;margin:0;white-space:pre-wrap">${escapeHtml(notice.long.text)}</p>`
    : ""
}
${
  notice.link
    ? `<p style="margin:24px 0 0"><a href="${escapeHtml(notice.link.href)}" style="display:inline-block;background:#1b1c18;color:#ffffff;text-decoration:none;font-size:14px;padding:10px 16px;border-radius:8px">${escapeHtml(notice.link.label)}</a></p>`
    : ""
}
</div>`;

  const transport = nodemailer.createTransport({
    host: s.host,
    port: s.port,
    secure: s.security === "ssl",
    requireTLS: s.security === "starttls",
    auth: { user: s.username, pass: s.password },
    // A serverless function must not wait long for a mail server that never answers.
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  });
  try {
    await transport.sendMail({
      from: s.from_name ? { name: s.from_name, address: s.from_email } : s.from_email,
      to: s.to_emails,
      replyTo: notice.replyTo || undefined,
      subject: notice.subject.replace(/\s+/g, " ").slice(0, 200),
      text: plain,
      html,
    });
  } finally {
    transport.close();
  }
}

export type NoticeKind = "enquiries" | "applications" | "bookings";

/** Address of a record in the admin panel, for the button in the email. */
export const adminUrl = (path: string) => `${site.url}/admin/${path}`;

/**
 * Emails the team about a new submission, after the visitor's response has
 * been sent. It never throws: the submission is already saved, so a mail
 * problem is only written to the server log (Vercel > Logs).
 */
export function notifyTeam(kind: NoticeKind, notice: Notice): void {
  after(async () => {
    try {
      const s = await loadEmailSettings();
      if (!s.enabled || !s[`notify_${kind}`] || !canSend(s)) return;
      await deliver(s, notice);
    } catch (error) {
      console.error(`[mail] ${kind} notification was not sent: ${error instanceof Error ? error.message : String(error)}`);
    }
  });
}
