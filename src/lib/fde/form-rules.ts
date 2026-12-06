// The booking form's per-field rules, shared by the server (parseBooking) and
// the browser (fde-client.ts), so a mistake is shown before the form is sent
// and the server never disagrees with what the page accepted. Pure: no server
// imports. Anti-spam checks (honeypot, blocked words, rate limits) stay on the
// server only.
import { BUDGETS, HEADCOUNTS, containsUrl, vnPhoneE164 } from "./qualify";

export const COMPANY_LENGTH = { min: 2, max: 120 } as const;
export const TASK_LENGTH = { min: 15, max: 800 } as const;

const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63})+$/;

export interface FieldValues { company: string; email: string; phone: string; task: string; headcount: string; budget: string; consent: boolean }
export type FieldCode = "required" | "url" | "company_short" | "company_long" | "invalid" | "short" | "long";
export type FieldRuleErrors = Partial<Record<keyof FieldValues, FieldCode>>;

/** The error code of each field that breaks a rule; values are already trimmed. */
export function fieldErrors(v: FieldValues): FieldRuleErrors {
  const errors: FieldRuleErrors = {};
  if (!v.company) errors.company = "required";
  else if (containsUrl(v.company)) errors.company = "url";
  else if (v.company.length < COMPANY_LENGTH.min) errors.company = "company_short";
  else if (v.company.length > COMPANY_LENGTH.max) errors.company = "company_long";
  if (!v.email) errors.email = "required";
  else if (!emailPattern.test(v.email)) errors.email = "invalid";
  if (!v.phone) errors.phone = "required";
  else if (!vnPhoneE164(v.phone)) errors.phone = "invalid";
  if (!v.task) errors.task = "required";
  else if (containsUrl(v.task)) errors.task = "url";
  else if (v.task.length < TASK_LENGTH.min) errors.task = "short";
  else if (v.task.length > TASK_LENGTH.max) errors.task = "long";
  if (!(HEADCOUNTS as readonly string[]).includes(v.headcount)) errors.headcount = "required";
  if (!(BUDGETS as readonly string[]).includes(v.budget)) errors.budget = "required";
  if (!v.consent) errors.consent = "required";
  return errors;
}
