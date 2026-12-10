// Measurement for the FDE pages: the Google Ads tag (conversions and the
// site-visitor audience for retargeting) and the one event the booking flow
// sends, a booked triage call. Both IDs are public by design: they appear in
// every page's source. The events carry no personal data: never the name,
// email, phone, company, notes or the chosen time.
import type { FdeLocale } from "../../data/fde";

/** Google tag of the Google Ads account that runs the FDE campaigns. */
export const FDE_ADS_TAG = "AW-16923080770";
/** Conversion action "Lumi FDE - booked call" (category: Book appointment, counted once per click). */
export const FDE_ADS_BOOKED = `${FDE_ADS_TAG}/M_yQCJuugMMdEMLwxoU_`;
/** The matching Google Analytics recommended event. */
export const FDE_LEAD_EVENT = "generate_lead";

export type FdeFormPath = "in_page" | "no_js";

/**
 * Which page the form sits on (owner, 2026-12-08), sent as `form_page` with
 * every form event and the lead: `fde` is the form at the top of /fde,
 * `request` the Google Ads landing page /fde/request, `book` the no-JS
 * outcome page /fde/book. Register `form_page` as an event-scoped custom
 * dimension in GA4 to split reports by page.
 */
export const FDE_FORM_PAGES = ["fde", "request", "book"] as const;
export type FdeFormPage = (typeof FDE_FORM_PAGES)[number];

/** Reads a `data-form-page` value; anything unknown counts as the /fde form. */
export function formPageOf(value: string | null | undefined): FdeFormPage {
  return (FDE_FORM_PAGES as readonly string[]).includes(value ?? "") ? value as FdeFormPage : "fde";
}

export interface FdeLeadParams {
  readonly lead_source: "fde_booking";
  readonly language: FdeLocale;
  readonly form_path: FdeFormPath;
  readonly form_page?: FdeFormPage;
  readonly fde_service?: string;
}

/**
 * The task card chosen (owner, 2026-12-10), sent as `fde_service` with the
 * funnel events and the lead: one of SERVICES (quote, intake, reconcile,
 * report, followup, other), never what was typed for "Việc khác".
 */
export const FDE_SERVICE_VALUES = ["quote", "intake", "reconcile", "report", "followup", "other"] as const;
export const serviceParam = (value: string | null | undefined): string => (FDE_SERVICE_VALUES as readonly string[]).includes(value ?? "") ? value as string : "";

export function fdeLeadParams(lang: FdeLocale, formPath: FdeFormPath, formPage?: FdeFormPage): FdeLeadParams {
  return formPage ? { lead_source: "fde_booking", language: lang, form_path: formPath, form_page: formPage } : { lead_source: "fde_booking", language: lang, form_path: formPath };
}

type Gtag = (command: "event", name: string, params: Readonly<Record<string, string>>) => void;

/** Sends the booked call to Analytics and to Google Ads if the page's gtag stub is present; never throws. */
export function reportFdeLead(lang: FdeLocale, formPath: FdeFormPath, target: { gtag?: unknown } = globalThis as { gtag?: unknown }, formPage?: FdeFormPage, service?: string): boolean {
  if (typeof target.gtag !== "function") return false;
  const gtag = target.gtag as Gtag;
  const chosen = serviceParam(service);
  try {
    gtag("event", FDE_LEAD_EVENT, { ...fdeLeadParams(lang, formPath, formPage), ...(chosen ? { fde_service: chosen } : {}) });
    gtag("event", "conversion", { send_to: FDE_ADS_BOOKED });
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- form funnel
//
// Why visitors leave the booking form (owner, 2026-12-03). Each event carries
// only field names, counts and the server's error codes, never what was typed.
// In GA4, register `field_name`, `error_fields`, `last_field`,
// `filled_fields`, `error_source`, `form_page`, `fde_service` and `filled_count` as event-scoped custom
// dimensions or metrics to break the events down in reports. Since
// 2026-12-10 `task` is the one-line "Việc khác" field inside its card (the
// optional note below the phone is gone), so `task:required` means "Việc
// khác" was chosen and left empty.

/** The form fields the funnel names, in form order. Anything else (honeypot, locale) is never reported. */
export const FDE_FUNNEL_FIELDS = ["service", "task", "company", "phone", "consent", "email", "headcount", "budget"] as const;
export type FdeFunnelField = (typeof FDE_FUNNEL_FIELDS)[number];

export const FDE_FUNNEL_EVENTS = {
  /** The form is at least half on screen (once per page view). */
  view: "fde_form_view",
  /** First focus or input inside the form. */
  start: "fde_form_start",
  /** A field holds a value for the first time (once per field). */
  field: "fde_form_field",
  /** The submit button was pressed. */
  submit: "fde_form_submit",
  /** The submission was refused; `error_fields` lists `field:code`, `error_source` says by what (client, server, http, network). */
  error: "fde_form_error",
  /** The page was left after starting the form and before a successful submission. */
  abandon: "fde_form_abandon",
} as const;

export const isFunnelField = (name: string): name is FdeFunnelField => (FDE_FUNNEL_FIELDS as readonly string[]).includes(name);

/** `field:code` pairs for known fields and form-level codes, in form order; never a value the person typed. */
export function errorFieldsParam(errors: Readonly<Record<string, string>>): string {
  const order = [...FDE_FUNNEL_FIELDS, "slot", "form"];
  return Object.entries(errors)
    .filter(([field, code]) => order.includes(field) && /^[a-z0-9_]{1,40}$/.test(code))
    .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
    .map(([field, code]) => `${field}:${code}`)
    .join(",");
}

/** Sends one funnel event if the page's gtag stub is present; never throws. */
export function reportFdeFunnel(name: (typeof FDE_FUNNEL_EVENTS)[keyof typeof FDE_FUNNEL_EVENTS], lang: FdeLocale, params: Readonly<Record<string, string | number>> = {}, target: { gtag?: unknown } = globalThis as { gtag?: unknown }): boolean {
  if (typeof target.gtag !== "function") return false;
  try {
    (target.gtag as (command: "event", name: string, params: Readonly<Record<string, string | number>>) => void)("event", name, { lead_source: "fde_booking", language: lang, ...params, transport_type: "beacon" });
    return true;
  } catch {
    return false;
  }
}
