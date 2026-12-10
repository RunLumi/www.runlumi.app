// The booking form's per-field rules, shared by the server (parseBooking) and
// the browser (fde-client.ts), so a mistake is shown before the form is sent
// and the server never disagrees with what the page accepted. Pure: no server
// imports. Anti-spam checks (honeypot, blocked words, rate limits) stay on the
// server only.
//
// Short form (owner, 2026-12-07): only the service, the phone/Zalo number,
// the company and consent are required. Since 2026-12-10 the note (`task`) is
// asked only for "Việc khác" (service `other`), where it is required. Email,
// headcount and budget are optional; when given they are still checked, so a
// page cached with the older long form keeps working.
import { BUDGETS, HEADCOUNTS, SERVICES, containsUrl, vnPhoneE164 } from "./qualify";

export const COMPANY_LENGTH = { min: 2, max: 120 } as const;
export const TASK_LENGTH = { max: 800 } as const;
/** The "Việc khác" field on the current form (older pages allowed 800). */
export const OTHER_TASK_LENGTH = { max: 200 } as const;

const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63})+$/;

export interface FieldValues { service: string; company: string; email: string; phone: string; task: string; headcount: string; budget: string; consent: boolean }
export type FieldCode = "required" | "url" | "company_short" | "company_long" | "invalid" | "long";
export type FieldRuleErrors = Partial<Record<keyof FieldValues, FieldCode>>;

/** The error code of each field that breaks a rule; values are already trimmed. */
export function fieldErrors(v: FieldValues): FieldRuleErrors {
  const errors: FieldRuleErrors = {};
  if (!(SERVICES as readonly string[]).includes(v.service)) errors.service = "required";
  if (!v.phone) errors.phone = "required";
  else if (!vnPhoneE164(v.phone)) errors.phone = "invalid";
  if (!v.company) errors.company = "required";
  else if (containsUrl(v.company)) errors.company = "url";
  else if (v.company.length < COMPANY_LENGTH.min) errors.company = "company_short";
  else if (v.company.length > COMPANY_LENGTH.max) errors.company = "company_long";
  if (v.email && !emailPattern.test(v.email)) errors.email = "invalid";
  if (v.service === "other" && !v.task) errors.task = "required";
  else if (v.task && containsUrl(v.task)) errors.task = "url";
  else if (v.task.length > TASK_LENGTH.max) errors.task = "long";
  if (v.headcount && !(HEADCOUNTS as readonly string[]).includes(v.headcount)) errors.headcount = "required";
  if (v.budget && !(BUDGETS as readonly string[]).includes(v.budget)) errors.budget = "required";
  if (!v.consent) errors.consent = "required";
  return errors;
}
