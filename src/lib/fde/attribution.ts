// Where an FDE lead came from (owner, 2026-12-10: the first lead after the
// new form could not be traced to Google Ads or anything else).
//
// The browser notes the ad click id (gclid / gbraid / wbraid), the utm_*
// tags and the referring site when a visitor lands on a page with the FDE
// form, keeps it for 30 days, and sends it with the form as one hidden
// field. The server keeps only allow-listed keys with plain values, writes a
// short label into the lead's source detail for the team, and the whole
// record into the website-enquiry payload (a gclid there is what an offline
// conversion import needs later). Only the referrer's host and the landing
// path are kept: never a full URL, which can carry personal data.

export const ATTRIBUTION_FIELD = "attribution";
export const ATTRIBUTION_STORAGE_KEY = "fde_attribution";
export const ATTRIBUTION_MAX_AGE_MS = 30 * 24 * 3_600_000;

export const CLICK_KEYS = ["gclid", "gbraid", "wbraid"] as const;
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const PARAM_KEYS = [...CLICK_KEYS, ...UTM_KEYS] as const;
type ParamKey = (typeof PARAM_KEYS)[number];

export type Attribution = Partial<Record<ParamKey, string>> & {
  /** Host of the referring site, when it was another site. */
  referrer?: string;
  /** Path of the page the visitor landed on (no query). */
  landing?: string;
  /** When it was noted (ISO). */
  at?: string;
};

const VALUE = /^[\p{L}\p{M}\p{N} ._~+\-|:/()]{1,150}$/u;
const HOST = /^[a-z0-9.-]{1,253}$/;
const PATH = /^\/[A-Za-z0-9._~\-/]{0,200}$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

const value = (raw: unknown) => {
  if (typeof raw !== "string") return "";
  const text = raw.replace(/\s+/g, " ").trim();
  return VALUE.test(text) ? text : "";
};

/** True when the record says how the visitor arrived (a click id, a utm tag or another site). */
export function hasSource(a: Attribution | null | undefined): a is Attribution {
  return !!a && (PARAM_KEYS.some((key) => a[key]) || !!a.referrer);
}

/** True when the visit came from a paid click or a tagged link. */
export function isTagged(a: Attribution | null | undefined): boolean {
  return !!a && PARAM_KEYS.some((key) => a[key]);
}

/**
 * Reads a landing: the query string, the referrer URL and the page path.
 * Returns null when nothing says where the visitor came from (no tag and
 * no other site), so a later page view never wipes an earlier source.
 */
export function captureAttribution(search: string, referrer: string, path: string, ownHost: string, now: Date): Attribution | null {
  const params = new URLSearchParams(search);
  const out: Attribution = {};
  for (const key of PARAM_KEYS) { const v = value(params.get(key)); if (v) out[key] = v; }
  let host = "";
  try { host = referrer ? new URL(referrer).hostname.toLowerCase() : ""; } catch { host = ""; }
  if (host && host !== ownHost.toLowerCase() && HOST.test(host)) out.referrer = host;
  if (!hasSource(out)) return null;
  if (PATH.test(path)) out.landing = path;
  out.at = now.toISOString();
  return out;
}

/**
 * Which record to keep: a new tagged landing always wins (the latest ad
 * click), a new untagged referral only replaces nothing or an expired
 * record, so returning from a search engine does not hide the ad click.
 */
export function chooseAttribution(stored: Attribution | null, landed: Attribution | null, now: Date): Attribution | null {
  const fresh = stored?.at && now.getTime() - Date.parse(stored.at) < ATTRIBUTION_MAX_AGE_MS ? stored : null;
  if (!landed) return fresh;
  if (isTagged(landed) || !fresh) return landed;
  return fresh;
}

/** Server side: the hidden field's JSON, reduced to allow-listed keys with plain values. */
export function parseAttribution(raw: FormDataEntryValue | null): Attribution | null {
  if (typeof raw !== "string" || !raw || raw.length > 4000) return null;
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return null; }
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const input = data as Record<string, unknown>;
  const out: Attribution = {};
  for (const key of PARAM_KEYS) { const v = value(input[key]); if (v) out[key] = v; }
  const host = typeof input.referrer === "string" ? input.referrer.toLowerCase() : "";
  if (HOST.test(host)) out.referrer = host;
  if (!hasSource(out)) return null;
  if (typeof input.landing === "string" && PATH.test(input.landing)) out.landing = input.landing;
  if (typeof input.at === "string" && ISO.test(input.at)) out.at = input.at;
  return out;
}

const cut = (text: string, max: number) => text.length > max ? `${text.slice(0, max - 1)}…` : text;

/** A short Vietnamese label for the lead's source detail, read by the team. */
export function attributionLabel(a: Attribution | null): string {
  if (!a) return "nguồn: không rõ (vào thẳng hoặc trình duyệt chặn)";
  const parts: string[] = [];
  if (a.gclid || a.gbraid || a.wbraid) parts.push("Google Ads");
  const utm = [a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean).join(" / ");
  if (utm) parts.push(`utm ${cut(utm, 80)}`);
  if (a.utm_term) parts.push(`từ khoá "${cut(a.utm_term, 40)}"`);
  if (!parts.length && a.referrer) parts.push(`từ ${a.referrer}`);
  if (a.landing) parts.push(`vào ${a.landing}`);
  return `nguồn: ${parts.join(", ")}`;
}
