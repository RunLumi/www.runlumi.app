// Qualification answers on the FDE booking form (owner spec 2026-12-01):
// how many staff would use AI and the rough monthly AI budget. Both are
// self-reported, non-binding estimates that help the team prioritise; they
// never decide anything on their own and are never shown as Lumi prices.

export const HEADCOUNTS = ["1-5", "6-20", "21-50", "51-200", "200+", "unknown"] as const;
export type Headcount = (typeof HEADCOUNTS)[number];
export const BUDGETS = ["lt20", "20-50", "50-100", "100-300", "300+", "unknown"] as const;
export type Budget = (typeof BUDGETS)[number];

type Labels<T extends string> = Record<T, { en: string; vi: string }>;

// The task the person wants AI to take on (owner, 2026-12-07): the short form
// at the top of /fde asks this instead of headcount and budget. The options
// follow the FDE ICP (docs/fde/STRATEGY.md): repetitive B2B workflows.
export const SERVICES = ["quote", "intake", "reconcile", "report", "followup", "other"] as const;
export type Service = (typeof SERVICES)[number];

export const serviceLabels: Labels<Service> = {
  quote: { en: "Quotes and product matching", vi: "Báo giá, khớp mã sản phẩm" },
  intake: { en: "Orders and requests from email into the system", vi: "Nhập đơn, yêu cầu từ email vào hệ thống" },
  reconcile: { en: "Reconciling orders, receivables, COD or stock", vi: "Đối soát đơn hàng, công nợ, tiền COD, tồn kho" },
  report: { en: "Recurring reports from several files", vi: "Báo cáo định kỳ từ nhiều file" },
  followup: { en: "Chasing open items", vi: "Theo dõi, nhắc việc còn treo" },
  other: { en: "Another task", vi: "Việc khác" },
};

export const headcountLabels: Labels<Headcount> = {
  "1-5": { en: "1–5", vi: "1–5" },
  "6-20": { en: "6–20", vi: "6–20" },
  "21-50": { en: "21–50", vi: "21–50" },
  "51-200": { en: "51–200", vi: "51–200" },
  "200+": { en: "More than 200", vi: "Trên 200" },
  unknown: { en: "Not sure yet", vi: "Chưa rõ" },
};

export const budgetLabels: Labels<Budget> = {
  lt20: { en: "Under 20 million VND", vi: "Dưới 20 triệu" },
  "20-50": { en: "20–50 million VND", vi: "20–50 triệu" },
  "50-100": { en: "50–100 million VND", vi: "50–100 triệu" },
  "100-300": { en: "100–300 million VND", vi: "100–300 triệu" },
  "300+": { en: "Over 300 million VND", vi: "Trên 300 triệu" },
  unknown: { en: "Not decided yet", vi: "Chưa xác định" },
};

/** Consumer mailbox providers: the team sees "free email" instead of a company domain. A label, never a block. */
export const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.com.vn", "ymail.com", "outlook.com", "outlook.com.vn", "hotmail.com", "live.com", "msn.com",
  "icloud.com", "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com", "gmx.com", "zoho.com", "yandex.com", "mail.com",
]);

export type EmailKind = "company" | "free";
export function emailKind(email: string): EmailKind {
  return FREE_EMAIL_DOMAINS.has(email.slice(email.lastIndexOf("@") + 1).toLowerCase()) ? "free" : "company";
}

export const emailKindLabels: Labels<EmailKind> = {
  company: { en: "Company domain", vi: "Tên miền công ty" },
  free: { en: "Free email", vi: "Email miễn phí" },
};

/**
 * A Vietnamese phone number in E.164 (+84 and 9 digits), or null.
 * Accepts 0xxxxxxxxx, +84xxxxxxxxx, 84xxxxxxxxx, 0084xxxxxxxxx and +84 0xxxxxxxxx,
 * with spaces, dots, dashes or brackets.
 */
export function vnPhoneE164(raw: string): string | null {
  // Full-width digits (some Vietnamese keyboards) count as digits; the country
  // code may be written +84, 84 or 0084, with or without the leading 0 after it.
  const compact = raw.replace(/[\uFF10-\uFF19]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xFF10 + 48)).replace(/[\s.()\-\u2010-\u2015]/g, "");
  const country = /^(?:\+|00)?84(?=0?\d{9}$)/.exec(compact);
  const rest = country ? compact.slice(country[0].length) : compact;
  const national = country && rest.length === 9 ? `0${rest}` : rest;
  return /^0\d{9}$/.test(national) ? `+84${national.slice(1)}` : null;
}

/** Links in free text: http(s)://, www. or a host followed by a path (abc.xyz/…). */
export function containsUrl(value: string): boolean {
  return /https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}\/\S*/i.test(value);
}
