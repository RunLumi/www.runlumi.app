// Booking-form error codes → the localized message (src/data/fde-form.ts), shared by
// the in-page JSON response and the no-JavaScript page. Pure: safe in prerendered pages.
/** One field's error code → its message (shared by the in-page form and the no-JS page). */
export function fieldMessage(e: Record<string, string>, field: string, code: string): string {
  if (field === "email" && code === "invalid") return e.invalid;
  if (field === "phone" && code === "invalid") return e.phone;
  if (field === "consent") return e.consent;
  if (field === "task" && code === "required") return e.other ?? e.required;
  if (field === "service") return e.service ?? e.choose;
  if (field === "headcount" || field === "budget") return e.choose;
  if (field === "slot") return code === "required" ? e.slot : code === "taken" ? e.taken : e.unavailable;
  if (field === "form") return e[code] ?? e.server;
  return e[code] ?? e.required;
}
