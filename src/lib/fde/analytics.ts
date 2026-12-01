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

export interface FdeLeadParams {
  readonly lead_source: "fde_booking";
  readonly language: FdeLocale;
  readonly form_path: FdeFormPath;
}

export function fdeLeadParams(lang: FdeLocale, formPath: FdeFormPath): FdeLeadParams {
  return { lead_source: "fde_booking", language: lang, form_path: formPath };
}

type Gtag = (command: "event", name: string, params: Readonly<Record<string, string>>) => void;

/** Sends the booked call to Analytics and to Google Ads if the page's gtag stub is present; never throws. */
export function reportFdeLead(lang: FdeLocale, formPath: FdeFormPath, target: { gtag?: unknown } = globalThis as { gtag?: unknown }): boolean {
  if (typeof target.gtag !== "function") return false;
  const gtag = target.gtag as Gtag;
  try {
    gtag("event", FDE_LEAD_EVENT, { ...fdeLeadParams(lang, formPath) });
    gtag("event", "conversion", { send_to: FDE_ADS_BOOKED });
    return true;
  } catch {
    return false;
  }
}
