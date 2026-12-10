import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fieldErrors } from "../src/lib/fde/form-rules.ts";
import { fieldMessage } from "../src/lib/fde/messages.ts";
import { fdeFormContent } from "../src/data/fde-form.ts";
import { CALLBACK_ACTION, LEAD_NO_NAME, chosenTask, parseBooking, requestCall } from "../src/lib/fde/booking.ts";
import { FDE_LEAD_EVENT, reportFdeFunnel, reportFdeLead, serviceParam } from "../src/lib/fde/analytics.ts";
import { eventCard } from "../src/lib/crm/lark/cards.ts";
import { sqliteD1 } from "./support/d1-sqlite.ts";

const NOW = new Date("2026-12-10T09:00:00.000Z");
const base = { service: "other", company: "Công ty TNHH Toàn Tâm", email: "", phone: "0912 345 678", task: "", headcount: "", budget: "", consent: true };
const form = (extra: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries({ company: "Công ty TNHH Toàn Tâm", phone: "0912 345 678", locale: "vi", consent: "yes", ...extra })) data.set(key, value);
  return data;
};

test("Việc khác (2026-12-10): the field is required only when it is chosen", () => {
  assert.equal(fieldErrors(base).task, "required");
  assert.equal(fieldErrors({ ...base, task: "Nhập hoá đơn đầu vào từ email" }).task, undefined);
  assert.equal(fieldErrors({ ...base, service: "quote" }).task, undefined, "a listed task needs no text");
  assert.equal(fieldMessage(fdeFormContent.vi.errors as Record<string, string>, "task", "required"), "Vui lòng ghi việc doanh nghiệp muốn cải thiện.");
  assert.equal(fieldMessage(fdeFormContent.en.errors as Record<string, string>, "task", "required"), "Please tell us which task.");
  const refused = parseBooking(form({ service: "other" }));
  assert.equal(refused.ok, false);
  assert.equal(!refused.ok && refused.errors.task, "required", "the server agrees with the page");
});

test("form: no free-text note; Việc khác on its own row with its field inside the card", () => {
  const html = readFileSync("src/components/fde/BookingForm.astro", "utf8");
  assert.doesNotMatch(html, /<textarea/);
  assert.doesNotMatch(html, /f\.optional|f\.taskPlaceholder/);
  const card = html.slice(html.indexOf("data-choice-other"), html.indexOf("</fieldset>"));
  assert.match(card, /type="radio" name="service" value=\{other\[0\]\}/);
  assert.match(card, /<input id="bk-task" name="task" type="text" maxlength=\{OTHER_TASK_LENGTH\.max\}/);
  assert.match(card, /data-error-for="task"/);
  const css = readFileSync("src/styles/fde.css", "utf8");
  assert.match(css, /\.fde-choice-other \{ grid-column: 1 \/ -1;/, "its own row");
  assert.match(css, /\.fde-choice-other\.is-open \.fde-other-field, \.fde-choice-other:has\(input\[type="radio"\]:checked\) \.fde-other-field \{ display: grid;/, "opens with JS or with :has");
  assert.match(css, /\.fde-choice-card input\[type="radio"\] \{ position: absolute; opacity: 0;/, "only the radio is visually hidden");
  const client = readFileSync("src/scripts/fde-client.ts", "utf8");
  assert.match(client, /otherInput\.disabled = !open;/, "not sent when another task is chosen");
  assert.match(client, /otherInput\.required = open;/);
  assert.match(client, /if \(open && focus\) setTimeout\(\(\) => otherInput\.focus\(\), 0\);/, "typing starts right away");
  assert.deepEqual(fdeFormContent.vi.form.serviceOptions.at(-1), ["other", "Việc khác", "Việc chưa có ở trên"]);
});

test("CRM and Lark: the request says what they want and the next step, nothing about a chosen time", async () => {
  assert.equal(chosenTask({ service: "other", task: "Nhập hoá đơn" }), "Việc khác: Nhập hoá đơn");
  assert.equal(chosenTask({ service: "quote", task: "" }), "Báo giá, khớp mã sản phẩm");
  assert.doesNotMatch(CALLBACK_ACTION + LEAD_NO_NAME, /chọn giờ|đặt lịch/);
  const db = sqliteD1("jobs");
  const parsed = parseBooking(form({ service: "other", task: "Nhập hoá đơn đầu vào từ email" }));
  assert.ok(parsed.ok);
  assert.ok((await requestCall({ db, ip: "203.0.113.9", now: NOW }, parsed.input)).ok);
  const lead = db.raw.prepare("SELECT id, name, need, next_action, source_detail FROM crm_lead_records").get() as Record<string, string>;
  assert.equal(lead.name, "Chưa rõ tên (form FDE)");
  assert.equal(lead.need, "Việc cần cải thiện: Việc khác: Nhập hoá đơn đầu vào từ email");
  assert.equal(lead.next_action, "Gọi hoặc nhắn Zalo cho khách trong 1 ngày làm việc để hẹn giờ tư vấn FDE 30 phút");
  const body = JSON.parse((db.raw.prepare("SELECT body FROM crm_events WHERE kind = 'lead_inbound'").get() as { body: string }).body);
  const card = JSON.stringify(eventCard({ kind: "lead_inbound", body, actorName: "FDE call request", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: lead.id, company: "Toàn Tâm", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
  assert.match(card, /Yêu cầu tư vấn FDE: Toàn Tâm/);
  assert.match(card, /Việc khác: Nhập hoá đơn đầu vào từ email/);
  assert.match(card, /Chờ phân công/);
  assert.doesNotMatch(card, /Ngân sách|Số nhân viên|Chưa rõ|chọn giờ/, "no placeholders for questions the form does not ask");
  assert.doesNotMatch(card, /@|\+84/);
});

test("GA: fde_service carries the card chosen, never the Việc khác text", () => {
  assert.equal(serviceParam("other"), "other");
  assert.equal(serviceParam("Nhập hoá đơn"), "");
  const calls: unknown[][] = [];
  reportFdeLead("vi", "in_page", { gtag: (...args: unknown[]) => { calls.push(args); } }, "request", "quote");
  assert.deepEqual(calls[0], ["event", FDE_LEAD_EVENT, { lead_source: "fde_booking", language: "vi", form_path: "in_page", form_page: "request", fde_service: "quote" }]);
  calls.length = 0;
  reportFdeLead("vi", "in_page", { gtag: (...args: unknown[]) => { calls.push(args); } }, "request", "typed text");
  assert.equal((calls[0][2] as Record<string, string>).fde_service, undefined);
  const client = readFileSync("src/scripts/fde-client.ts", "utf8");
  assert.match(client, /const chosen = \(\) => serviceParam\(form\.querySelector<HTMLInputElement>\('input\[name="service"\]:checked'\)\?\.value\);/);
  assert.ok(reportFdeFunnel("fde_form_submit", "vi", { form_page: "fde", fde_service: "other" }, { gtag: () => {} }));
});
