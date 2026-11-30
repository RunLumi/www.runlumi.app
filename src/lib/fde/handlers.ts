// Request handling for the public FDE routes, shared by the EN and VI pages.
// JSON for the in-page form (Accept: application/json), HTML otherwise.
import { env } from "cloudflare:workers";
import { sameOrigin } from "../http";
import { kickLark } from "../crm/lark/kick";
import { fdeFormContent } from "../../data/fde-form";
import { type BookingInput, type FieldErrors, availableSlots, book, bookingByToken, cancelBooking, type ManagedBooking, parseBooking } from "./booking";
import { formatSlot } from "./slots";

type Lang = "en" | "vi";
const bindings = () => env as unknown as Env;
const noStore = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...noStore } });
}

const wantsJson = (request: Request) => (request.headers.get("accept") ?? "").includes("application/json");

/** Error codes → messages, keyed by field, for the in-page form. */
export function errorCopy(lang: Lang, errors: FieldErrors): Record<string, string> {
  const e = fdeFormContent[lang].errors as Record<string, string>;
  const out: Record<string, string> = {};
  for (const [field, code] of Object.entries(errors)) {
    if (!code) continue;
    out[field] = field === "email" && code === "invalid" ? e.invalid
      : field === "phone" ? e.phone
      : field === "consent" ? e.consent
      : field === "slot" ? (code === "required" ? e.slot : code === "taken" ? e.taken : e.unavailable)
      : field === "form" ? e[code] ?? e.server
      : e[code] ?? e.required;
  }
  if (!out.form) out.summary = e.summary;
  return out;
}

export type BookOutcome =
  | { kind: "response"; response: Response }
  | { kind: "form"; status: number; values: Partial<BookingInput>; errors: FieldErrors; date: string; time: string }
  | { kind: "booked"; when: string; email: string; invite: "sent" | "failed" };

export async function handleBook(request: Request, lang: Lang): Promise<BookOutcome> {
  const page = lang === "vi" ? "/vi/fde" : "/fde";
  if (request.method !== "POST") return { kind: "response", response: new Response(null, { status: 303, headers: { Location: `${page}#book` } }) };
  if (!sameOrigin(request)) return { kind: "response", response: new Response("Forbidden", { status: 403, headers: noStore }) };
  let form: FormData;
  try { form = await request.formData(); } catch { return { kind: "response", response: new Response("Bad request", { status: 400, headers: noStore }) }; }
  const parsed = parseBooking(form);
  const asJson = wantsJson(request);
  const formLang: Lang = form.get("locale") === "vi" ? "vi" : form.get("locale") === "en" ? "en" : lang;
  const echo = { date: String(form.get("date") ?? "").slice(0, 10), time: String(form.get("time") ?? "").slice(0, 5) };
  if (!parsed.ok) {
    return asJson ? { kind: "response", response: json(422, { ok: false, errors: parsed.errors, copy: errorCopy(formLang, parsed.errors) }) }
      : { kind: "form", status: 422, values: parsed.values, errors: parsed.errors, ...echo };
  }
  const e = bindings();
  let result;
  try {
    result = await book({ db: e.DB, email: e.EMAIL, meetingUrl: e.FDE_MEETING_URL, ip: request.headers.get("cf-connecting-ip") ?? undefined }, parsed.input);
  } catch (error) {
    console.error("fde_booking_failed", error instanceof Error ? error.name : "unknown"); // !# policy: console
    const errors: FieldErrors = { form: "server" };
    return asJson ? { kind: "response", response: json(503, { ok: false, errors, copy: errorCopy(formLang, errors) }) }
      : { kind: "form", status: 503, values: parsed.input, errors, ...echo };
  }
  if (!result.ok) {
    return asJson ? { kind: "response", response: json(result.status, { ok: false, errors: result.errors, copy: errorCopy(formLang, result.errors) }) }
      : { kind: "form", status: result.status, values: parsed.input, errors: result.errors, ...echo };
  }
  kickLark();
  const slot = formatSlot(result.slot.start, formLang);
  const when = `${slot.day}, ${slot.range}`;
  if (asJson) {
    const r = fdeFormContent[formLang].result;
    return { kind: "response", response: json(201, { ok: true, invite: result.invite, copy: { title: r.title, lead: r.lead(when, parsed.input.email), inviteFailed: r.inviteFailed(parsed.input.email), reminders: r.reminders } }) };
  }
  return { kind: "booked", when, email: parsed.input.email, invite: result.invite };
}

export async function handleAvailability(): Promise<Response> {
  try {
    const slots = await availableSlots(bindings().DB);
    return new Response(JSON.stringify({ timezone: "Asia/Ho_Chi_Minh", slots: slots.map(({ start, date, time }) => ({ start, date, time })) }), {
      status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=15", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    console.error("fde_availability_failed", error instanceof Error ? error.name : "unknown"); // !# policy: console
    return json(503, { error: "unavailable" });
  }
}

export type ManageOutcome =
  | { kind: "response"; response: Response }
  | { kind: "view"; status: number; booking: (ManagedBooking & { when: string }) | null; message: "" | "cancelled_ok" | "not_found" | "past" | "already"; canCancel: boolean };

export async function handleManage(request: Request, token: string, lang: Lang): Promise<ManageOutcome> {
  const e = bindings();
  const view = async (status: number, message: Extract<ManageOutcome, { kind: "view" }>["message"]): Promise<ManageOutcome> => {
    const booking = await bookingByToken(e.DB, token);
    if (!booking) return { kind: "view", status: 404, booking: null, message: "not_found", canCancel: false };
    const slot = formatSlot(booking.starts_at, lang);
    const future = new Date(booking.starts_at).getTime() > Date.now();
    return { kind: "view", status, booking: { ...booking, when: `${slot.day}, ${slot.range} (GMT+7)` }, message, canCancel: booking.status === "confirmed" && future };
  };
  if (request.method === "POST") {
    if (!sameOrigin(request)) return { kind: "response", response: new Response("Forbidden", { status: 403, headers: noStore }) };
    const result = await cancelBooking({ db: e.DB, email: e.EMAIL, meetingUrl: e.FDE_MEETING_URL }, token);
    if (result.ok) { kickLark(); return view(200, "cancelled_ok"); }
    return view(result.reason === "not_found" ? 404 : 409, result.reason === "already_cancelled" ? "already" : result.reason);
  }
  return view(200, "");
}

