"use server";

import { EMAIL } from "@/lib/email";

/** Google can take several seconds to answer, more so after a quiet spell. */
const TIMEOUT = 20_000;

/**
 * Saves an email to the waitlist sheet through its Apps Script web app.
 * Resolves only once the script confirms it. Anything else throws, which shows
 * the form's error state. Next logs the error on the server and hides its
 * message from the browser, so messages must never include the URL or secret.
 */
export async function joinWaitlist(input: string): Promise<void> {
  const email = typeof input === "string" ? input.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) throw new Error("Waitlist: invalid email");

  const url = process.env.WAITLIST_URL;
  const secret = process.env.WAITLIST_SECRET;
  if (!url || !secret) {
    const missing = [!url && "WAITLIST_URL", !secret && "WAITLIST_SECRET"].filter(Boolean).join(" and ");
    throw new Error(`Waitlist: ${missing} not set, see .env.example`);
  }

  let res: Response;
  let body: string;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, secret }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    body = await res.text();
  } catch (e) {
    // fetch puts the URL in some of its messages, so only the kind of error is passed on
    const kind = e instanceof Error ? e.name : "unknown error";
    throw new Error(`Waitlist: the request to WAITLIST_URL failed (${kind})`);
  }

  let reply: { ok?: unknown } | null;
  try {
    reply = JSON.parse(body);
  } catch {
    const from = res.url ? new URL(res.url).hostname : "unknown host";
    throw new Error(`Waitlist: expected JSON but got a page from ${from} (status ${res.status}). Check the script is deployed with access set to Anyone`);
  }
  if (reply?.ok !== true) throw new Error("Waitlist: the script refused the signup. Check WAITLIST_SECRET matches the one in the script");
}
