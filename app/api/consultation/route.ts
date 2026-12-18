import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Consultation requests.
 * Phase 1: validates and, if CONSULTATION_WEBHOOK_URL is set, forwards the
 * payload as JSON (e.g. to Zapier / Make / a CRM / an email service).
 * Phase 2: replace with the client's chosen email/CRM integration.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const data = {
    name: clean(body.name, 120),
    phone: clean(body.phone, 40),
    email: clean(body.email, 160),
    practice: clean(body.practice, 60),
    message: clean(body.message, 4000),
    locale: clean(body.locale, 5),
    // Appointment requests also carry these.
    kind: clean(body.kind, 20) || "consultation",
    date: clean(body.date, 10),
    time: clean(body.time, 5),
    mode: clean(body.mode, 20),
    // The visitor ticked "I agree to the Terms & Conditions and the Privacy Policy".
    termsAccepted: body.termsAccepted === true,
  };

  if (!data.name || !data.phone || !EMAIL_RE.test(data.email) || !data.practice || !data.termsAccepted) {
    return NextResponse.json({ ok: false, error: "validation" }, { status: 422 });
  }

  const webhook = process.env.CONSULTATION_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, receivedAt: new Date().toISOString(), source: "website" }),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    } catch {
      return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
    }
  }

  return NextResponse.json({ ok: true });
}
