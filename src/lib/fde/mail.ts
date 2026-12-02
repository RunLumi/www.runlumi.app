// Emails to people who book an FDE triage call: the invitation (with a
// calendar attachment), two reminders and a cancellation. Nothing is sent
// before the team approves the booking in the CRM (owner, 2026-12-02): the
// invitation is the first email the person gets. Sent through the
// Cloudflare Email Service binding `EMAIL` from hi@runlumi.app. These are
// transactional messages to the person who asked for the call; Workspace
// notifications to staff go through src/lib/workspace/email.ts instead.
import { ORGANIZER, base64Utf8, buildIcs, type IcsEvent } from "./ics";
import { formatSlot } from "./slots";

export const SITE = "https://runlumi.app";

export interface BookingMail {
  id: string; name: string; email: string; company: string; locale: "en" | "vi";
  starts_at: string; ends_at: string; sequence: number;
}
export interface Composed { to: { email: string; name: string }; subject: string; text: string; html: string; ics?: { method: "REQUEST" | "CANCEL"; body: string } }
export type MailKind = "invite" | "reminder_day" | "reminder_hour" | "cancel";
export type MailResult = { ok: true; messageId: string } | { ok: false; reason: string; retry: boolean };

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
/** A name safe to print in a greeting: one line, no links, no markup. */
export function greetingName(value: string): string {
  const name = value.replace(/https?:\/\/\S*|www\.\S*|\S+\.\S+/gi, " ").replace(/[^\p{L}\p{M}\s'’-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  return /\p{L}/u.test(name) ? name : "";
}

export function manageUrl(token: string, locale: "en" | "vi"): string {
  return `${SITE}${locale === "vi" ? "/vi" : ""}/fde/booking/${token}`;
}

/** The meeting link, only when it is an https URL. */
export function meetingLink(raw: string | undefined): string | null {
  try {
    const url = new URL(raw ?? "");
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

const copy = {
  en: {
    summary: "30-minute call with Lumi",
    hello: (name: string) => name ? `Hello ${name},` : "Hello,",
    when: "When", where: "Where", vnTime: "Vietnam time, GMT+7",
    linkLater: "Online. Your engineer will email the video link before the call.",
    bringTitle: "To make 30 minutes count, bring:",
    bring: ["One task your team repeats every week", "5–10 real examples, with sensitive details removed", "A rough count: cases per month and minutes per case", "The software involved and who looks after it"],
    leaveTitle: "You will leave with:",
    leave: ["A first answer: is this task a good fit for AI?", "A rough range of the hours and cost at stake", "If it fits, the next step and how success will be measured"],
    manage: "Need another time? Cancel or rebook", reply: "Questions? Reply to this email.", sign: "The Lumi team · runlumi.app",
    invite: { subject: (day: string, time: string) => `Confirmed: your call with Lumi, ${day} at ${time} (GMT+7)`, lead: "Your 30-minute call is confirmed. The calendar invitation is attached." },
    reminder_day: { subject: (_day: string, time: string) => `Tomorrow at ${time}: your call with Lumi`, lead: "A reminder that your call is tomorrow." },
    reminder_hour: { subject: (_day: string, time: string) => `In one hour (${time}): your call with Lumi`, lead: "Your call starts in about an hour." },
    cancel: { subject: (day: string, time: string) => `Cancelled: your call with Lumi, ${day} at ${time}`, lead: "Your call has been cancelled and removed from your calendar.", rebook: "Book another time" },
  },
  vi: {
    summary: "Trao đổi 30 phút với Lumi",
    hello: (name: string) => name ? `Chào ${name},` : "Chào anh/chị,",
    when: "Thời gian", where: "Hình thức", vnTime: "giờ Việt Nam, GMT+7",
    linkLater: "Trực tuyến. Kỹ sư phụ trách sẽ gửi link họp qua email trước buổi trao đổi.",
    bringTitle: "Để 30 phút có ích nhất, anh/chị chuẩn bị giúp:",
    bring: ["Một việc đội của anh/chị lặp lại mỗi tuần", "5–10 ví dụ thật, đã ẩn thông tin nhạy cảm", "Ước tính số lượt mỗi tháng và số phút mỗi lượt", "Phần mềm đang dùng và người phụ trách"],
    leaveTitle: "Sau buổi trao đổi, anh/chị sẽ có:",
    leave: ["Câu trả lời ban đầu: việc này có phù hợp với AI không?", "Ước tính sơ bộ số giờ và chi phí liên quan", "Nếu phù hợp: bước tiếp theo và cách đo thành công"],
    manage: "Cần đổi giờ? Hủy hoặc đặt lại lịch", reply: "Có câu hỏi? Anh/chị chỉ cần trả lời email này.", sign: "Đội ngũ Lumi · runlumi.app",
    invite: { subject: (day: string, time: string) => `Đã xác nhận: trao đổi với Lumi, ${time} ${day} (GMT+7)`, lead: "Buổi trao đổi 30 phút của anh/chị đã được xác nhận. Lời mời lịch được đính kèm." },
    reminder_day: { subject: (_day: string, time: string) => `Ngày mai lúc ${time}: buổi trao đổi với Lumi`, lead: "Nhắc lịch: buổi trao đổi của anh/chị diễn ra vào ngày mai." },
    reminder_hour: { subject: (_day: string, time: string) => `Còn một giờ (${time}): buổi trao đổi với Lumi`, lead: "Buổi trao đổi của anh/chị bắt đầu sau khoảng một giờ nữa." },
    cancel: { subject: (day: string, time: string) => `Đã hủy: buổi trao đổi với Lumi, ${time} ${day}`, lead: "Buổi trao đổi đã được hủy và gỡ khỏi lịch của anh/chị.", rebook: "Đặt giờ khác" },
  },
} as const;

export function icsEvent(booking: BookingMail, meeting: string | null, manage: string | null): IcsEvent {
  const c = copy[booking.locale];
  // The manage link stays in the email only: a shared calendar must not be able to cancel.
  void manage;
  const description = [c.invite.lead, "", `${c.bringTitle}`, ...c.bring.map((item) => `- ${item}`), "", ...(meeting ? [meeting] : [c.linkLater])].join("\n");
  return {
    uid: `${booking.id}@runlumi.app`, sequence: booking.sequence, start: booking.starts_at, end: booking.ends_at,
    summary: c.summary, description, location: meeting ?? (booking.locale === "vi" ? "Trực tuyến" : "Online"),
    url: meeting ?? `${SITE}${booking.locale === "vi" ? "/vi" : ""}/fde`,
    attendee: { name: greetingName(booking.name) || booking.email, email: booking.email },
  };
}

/** Composes one email to the person who booked. `manage` is the private manage link (absent after cancellation). */
export function composeMail(kind: MailKind, booking: BookingMail, options: { meeting: string | null; manage: string | null; now?: Date }): Composed {
  const lang = booking.locale;
  const c = copy[lang];
  const slot = formatSlot(booking.starts_at, lang);
  const part = c[kind];
  const name = greetingName(booking.name);
  const whenLine = `${slot.day}, ${slot.range} (${c.vnTime})`;
  const where = kind === "cancel" ? null : options.meeting ?? c.linkLater;
  const withLists = kind !== "cancel";
  const rebook = `${SITE}${lang === "vi" ? "/vi" : ""}/fde#book`;
  const text = [
    c.hello(name), "", part.lead, "",
    `${c.when}: ${whenLine}`, ...(where ? [`${c.where}: ${where}`] : []),
    ...(withLists ? ["", c.bringTitle, ...c.bring.map((item) => `- ${item}`), "", c.leaveTitle, ...c.leave.map((item) => `- ${item}`)] : ["", `${copy[lang].cancel.rebook}: ${rebook}`]),
    ...(options.manage && kind !== "cancel" ? ["", `${c.manage}: ${options.manage}`] : []),
    "", c.reply, "", "—", c.sign,
  ].join("\n");
  const list = (items: readonly string[]) => `<ul style="margin:8px 0 16px;padding-left:20px">${items.map((item) => `<li style="margin:4px 0">${escape(item)}</li>`).join("")}</ul>`;
  const row = (label: string, value: string, href?: string) => `<tr><td style="padding:6px 16px 6px 0;color:#5E6677;vertical-align:top;white-space:nowrap">${escape(label)}</td><td style="padding:6px 0;color:#102A43;font-weight:600">${href ? `<a href="${escape(href)}" style="color:#006093">${escape(value)}</a>` : escape(value)}</td></tr>`;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;background:#F4F0E8;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#172033;line-height:1.55">`
    + `<div style="max-width:560px;margin:0 auto;padding:24px 16px">`
    + `<p style="margin:0 0 16px;font-size:13px;letter-spacing:.08em;color:#5E6677">LUMI</p>`
    + `<div style="background:#fff;border:1px solid #D9DEE8;border-radius:8px;padding:24px">`
    + `<p style="margin:0 0 12px">${escape(c.hello(name))}</p><p style="margin:0 0 16px">${escape(part.lead)}</p>`
    + `<table role="presentation" style="border-collapse:collapse;margin:0 0 16px">${row(c.when, whenLine)}${where ? row(c.where, where, options.meeting ?? undefined) : ""}</table>`
    + (withLists ? `<p style="margin:16px 0 0;font-weight:600;color:#102A43">${escape(c.bringTitle)}</p>${list(c.bring)}<p style="margin:0;font-weight:600;color:#102A43">${escape(c.leaveTitle)}</p>${list(c.leave)}` : `<p style="margin:16px 0"><a href="${escape(rebook)}" style="display:inline-block;padding:10px 16px;background:#006093;color:#fff;border-radius:8px;text-decoration:none">${escape(copy[lang].cancel.rebook)}</a></p>`)
    + (options.manage && kind !== "cancel" ? `<p style="margin:16px 0 0;font-size:14px"><a href="${escape(options.manage)}" style="color:#006093">${escape(c.manage)}</a></p>` : "")
    + `</div><p style="margin:16px 0 0;font-size:13px;color:#5E6677">${escape(c.reply)}<br>${escape(c.sign)}</p></div></body></html>`;
  const ics = kind === "invite" || kind === "cancel" ? { method: kind === "cancel" ? "CANCEL" as const : "REQUEST" as const, body: buildIcs(kind === "cancel" ? "CANCEL" : "REQUEST", icsEvent(booking, options.meeting, options.manage), options.now) } : undefined;
  return { to: { email: booking.email, name: name || booking.email }, subject: part.subject(slot.day, slot.time), text, html, ics };
}

/** Errors that will not fix themselves; everything else may be retried. */
const PERMANENT = new Set(["E_VALIDATION_ERROR", "E_TOO_MANY_RECIPIENTS", "E_SENDER_NOT_VERIFIED", "E_SENDER_DOMAIN_NOT_AVAILABLE", "E_RECIPIENT_NOT_ALLOWED", "E_RECIPIENT_PLAN_RESTRICTED", "E_RECIPIENT_SUPPRESSED", "E_CONTENT_TOO_LARGE", "E_HEADER_NOT_ALLOWED", "E_HEADER_USE_API_FIELD", "E_HEADER_NAME_INVALID", "E_HEADER_VALUE_INVALID", "E_HEADERS_TOO_LARGE", "E_HEADERS_TOO_MANY"]);
export const retryable = (reason: string) => reason !== "email_not_configured" && reason !== "invalid_message" && !PERMANENT.has(reason);

type Sender = Pick<SendEmail, "send">;

/** Sends one composed email. Never throws; never logs addresses. */
export async function deliver(binding: Sender | undefined, mail: Composed): Promise<MailResult> {
  if (!binding) return { ok: false, reason: "email_not_configured", retry: false };
  const message = (type: string): EmailMessageBuilder => ({
    from: { email: ORGANIZER.email, name: ORGANIZER.name },
    replyTo: ORGANIZER.email,
    to: { email: mail.to.email, name: mail.to.name },
    subject: mail.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
    text: mail.text,
    html: mail.html,
    ...(mail.ics ? { attachments: [{ disposition: "attachment" as const, filename: mail.ics.method === "CANCEL" ? "cancel.ics" : "invite.ics", type, content: base64Utf8(mail.ics.body) }] } : {}),
  });
  const attempt = async (type: string): Promise<MailResult> => {
    try {
      const result = await binding.send(message(type));
      return { ok: true, messageId: result.messageId };
    } catch (error) {
      const code = typeof (error as { code?: unknown })?.code === "string" ? (error as { code: string }).code : error instanceof TypeError ? "invalid_message" : "send_failed";
      return { ok: false, reason: code, retry: retryable(code) };
    }
  };
  const calendarType = mail.ics ? `text/calendar; method=${mail.ics.method}; charset=UTF-8` : "text/plain";
  const first = await attempt(calendarType);
  // If the service rejects MIME parameters on the attachment type, send the plain type.
  if (!first.ok && mail.ics && first.reason === "E_VALIDATION_ERROR") return attempt("text/calendar");
  return first;
}
