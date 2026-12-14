// Cloudflare Turnstile on the FDE request form (owner, 2026-12-14): a managed
// widget shown only when Cloudflare needs a click (the owner asked for
// invisible; Cloudflare's Invisible mode requires our privacy policy to cite
// its Turnstile Privacy Addendum, and runlumi.app has no privacy policy page
// yet, so the widget is Managed + interaction-only, which most visitors never
// see; switching the widget to Invisible later needs no code change). It runs
// when the visitor sends a complete form, and the server checks its token. A real visitor must never be lost to it (owner decision): a
// missing token (script blocked, in-app browser, slow network), an expired
// token or an outage of the check is still saved, marked "chưa xác minh" in
// the CRM. Only a token Cloudflare rejects as invalid is refused.
// The site key is public by design (it is in every page, like the Ads tag);
// the secret is the Worker secret TURNSTILE_SECRET_KEY. Without that secret
// (local dev, staging) nothing is checked and nothing is marked.

/** Production site key of the "lumi-fde-form-production" widget (RunLumi account; runlumi.app, www.runlumi.app). */
export const FDE_TURNSTILE_SITE_KEY = "";
/** Cloudflare's test key that always passes without a click (local dev); 3x00000000000000000000FF forces the click. */
export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000BB";
/** The form field the token travels in (Turnstile's own default name). */
export const TURNSTILE_FIELD = "cf-turnstile-response";
/** The widget action, checked on the server so a token from another form does not count. */
export const TURNSTILE_ACTION = "fde_request";
/** How long the server waits for Cloudflare before saving the lead unverified. */
export const TURNSTILE_VERIFY_TIMEOUT_MS = 3000;
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/** Cloudflare's tokens are at most 2048 characters; anything longer is not a token. */
const MAX_TOKEN = 2048;

/** passed: Cloudflare confirmed the token; unverified: saved but not confirmed; rejected: refused; off: no secret, no check. */
export type TurnstileVerdict = "passed" | "unverified" | "rejected" | "off";
export interface TurnstileCheck { verdict: TurnstileVerdict; reason: string }

interface SiteverifyBody { success?: boolean; action?: string; "error-codes"?: unknown }

/** Checks a Turnstile token with Cloudflare; never throws. `reason` is a short code for logs, never the token. */
export async function verifyTurnstile(options: { secret?: string; token: string; ip?: string; fetcher?: typeof fetch; timeoutMs?: number }): Promise<TurnstileCheck> {
  const secret = options.secret?.trim();
  if (!secret) return { verdict: "off", reason: "no_secret" };
  const token = options.token.trim();
  if (!token) return { verdict: "unverified", reason: "no_token" };
  if (token.length > MAX_TOKEN) return { verdict: "rejected", reason: "too_long" };
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (options.ip) body.set("remoteip", options.ip);
  let data: SiteverifyBody;
  try {
    const response = await (options.fetcher ?? fetch)(SITEVERIFY, { method: "POST", body, signal: AbortSignal.timeout(options.timeoutMs ?? TURNSTILE_VERIFY_TIMEOUT_MS) });
    if (!response.ok) return { verdict: "unverified", reason: `http_${response.status}` };
    data = await response.json() as SiteverifyBody;
  } catch (error) {
    return { verdict: "unverified", reason: error instanceof Error && error.name === "TimeoutError" ? "timeout" : "network" };
  }
  if (data.success === true) {
    return data.action && data.action !== TURNSTILE_ACTION ? { verdict: "rejected", reason: "wrong_action" } : { verdict: "passed", reason: "ok" };
  }
  const codes = Array.isArray(data["error-codes"]) ? data["error-codes"].filter((code): code is string => typeof code === "string") : [];
  // A forged or garbage token. Expired or reused tokens (timeout-or-duplicate),
  // a wrong secret on our side and Cloudflare errors never cost a real visitor.
  if (codes.includes("invalid-input-response")) return { verdict: "rejected", reason: "invalid" };
  return { verdict: "unverified", reason: codes.map((code) => code.replace(/[^a-z-]/g, "")).join("+").slice(0, 60) || "failed" };
}

/** The note on a lead saved without a confirmed check; empty when there is nothing to say. */
export function verdictNote(verdict: TurnstileVerdict | undefined): string {
  return verdict === "unverified" ? "chưa xác minh chống bot (Turnstile)" : "";
}
