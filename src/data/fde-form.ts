// Booking form, booking result, manage-link and clients-page copy for /fde.
import type { FdeLocale } from "./fde";

const en = {
  form: {
    eyebrow: "Lumi FDE",
    title: "Book a free 30-minute consultation",
    subtitle: "Choose the workflow. A Lumi engineer contacts you within one working day to schedule the consultation.",
    // Task cards (owner, 2026-12-10): [value, title, what it covers]; values are SERVICES in src/lib/fde/qualify.ts.
    service: "The task",
    serviceOptions: [["quote", "Quotes", "Quotes and product matching"], ["intake", "Order entry", "Orders and requests from email into your system"], ["reconcile", "Reconciliation", "Orders, receivables, COD, stock"], ["report", "Reports", "Recurring reports from several files"], ["followup", "Follow-ups", "Chasing open items"], ["other", "Something else", "Not listed above"]] as [string, string, string][],
    company: "Company", companyPlaceholder: "ABC Co., Ltd.",
    phone: "Phone / Zalo", phonePlaceholder: "0912 345 678",
    // "Something else" opens a required one-line field inside its card (owner, 2026-12-10).
    other: "Which task?", otherPlaceholder: "e.g. invoices from email",
    consent: "I agree that Lumi may contact me about this request.",
    submit: "Book a free 30-minute consultation", submitting: "Sending…",
    assurances: ["Reply within one working day", "Free quote for the first pilot", "Not a sales pitch"],
    honeypot: "Leave this empty",
    // Still read by /fde/book for pages cached with the older long form.
    email: "Work email", headcount: "Staff expected to use AI", budget: "Expected monthly budget for AI", choose: "Choose",
    headcountOptions: [["1-5", "1–5"], ["6-20", "6–20"], ["21-50", "21–50"], ["51-200", "51–200"], ["200+", "More than 200"], ["unknown", "Not sure yet"]] as [string, string][],
    budgetOptions: [["lt20", "Under 20 million VND"], ["20-50", "20–50 million VND"], ["50-100", "50–100 million VND"], ["100-300", "100–300 million VND"], ["300+", "Over 300 million VND"], ["unknown", "Not decided yet"]] as [string, string][],
  },
  errors: {
    required: "Please fill this in.", other: "Please tell us which task.", choose: "Please choose one.", invalid: "That email address isn't in a valid format.", service: "Please choose a task.",
    phone: "Enter a 10-digit Vietnamese number starting with 0 or +84.",
    short: "Please say a little more (at least 15 characters) so the consultation can go straight to the point.", long: "Please keep it under 800 characters.",
    url: "Please don't include links.", company_short: "Enter at least 2 characters.", company_long: "Please keep it under 120 characters.",
    slot: "Pick a time.", unavailable: "That time isn't offered. Pick another.",
    taken: "Someone has just booked this time. Please pick another.", consent: "Please tick the box so we can contact you.",
    rate_limited: "We couldn't send your request. Please try again in a few minutes, or write to us at hi@runlumi.app.",
    verification: "We couldn't confirm this browser. Please reload the page and send again, or write to us at hi@runlumi.app.",
    too_many: "This email (or phone number) already has a call waiting for confirmation or coming up. To change the time, write to us at hi@runlumi.app.",
    already_booked_this: "You've already requested this time. We'll confirm it by email.", spam: "We couldn't accept this form.",
    already_requested: "We already have a request from this email (or phone number) and will contact you to agree a time. If it's urgent, write to us at hi@runlumi.app.",
    server: "Something went wrong on our side and your request was not saved. Please try again, or email us.",
    summary: "Please check the highlighted fields.",
  },
  result: {
    title: "Thank you. We've received your request.", lead: (email: string) => `A Lumi engineer will call or message you on Zalo within one working day to arrange a free 30-minute consultation.${email ? ` We'll also write to ${email}.` : ""}`,
    next: "Before the consultation", back: "Back to the FDE page", reminders: "If it's urgent, write to us at hi@runlumi.app.",
  },
  manage: {
    title: "Your call with Lumi", when: "When", company: "Company", status: "Status", confirmed: "Booked", cancelled: "Cancelled",
    cancel: "Cancel this call", cancelHint: "Cancelling releases the time and removes the event from your calendar.",
    cancelled_ok: "Your call is cancelled. We've emailed you a calendar cancellation.", rebook: "Book another time",
    not_found: "This link isn't valid. Check the link in your confirmation email.", past: "This call has already started or passed.",
    already: "This call was already cancelled.", reschedule: "To change the time, cancel here and book a new slot.",
  },
  clients: {
    title: "Clients | Lumi FDE, AI engineers in Vietnam",
    description: "Businesses in Vietnam that have worked with Cloudjet Solutions, the company behind Lumi, and the tasks where Lumi FDE engineers apply AI.",
    crumb: "Clients", eyebrow: "Cloudjet Solutions / Lumi FDE",
    heading: "Businesses that have worked with Cloudjet",
    lead: "Cloudjet Solutions builds Lumi. The organisations below have worked with Cloudjet on business software.",
    count: (n: number) => `${n} organisations`,
    proof: "We publish a result only when the client agrees and the numbers were measured together.",
    ctaTitle: "A free 30-minute consultation on one workflow", cta: "Book a free 30-minute consultation",
  },
};

const vi: typeof en = {
  form: {
    eyebrow: "Lumi FDE",
    title: "Đăng ký tư vấn miễn phí 30 phút",
    subtitle: "Chọn quy trình. Kỹ sư Lumi liên hệ trong 1 ngày làm việc để hẹn lịch tư vấn.",
    service: "Việc cần cải thiện",
    serviceOptions: [["quote", "Báo giá", "Lập báo giá, khớp mã sản phẩm"], ["intake", "Nhập đơn", "Đơn, yêu cầu từ email vào hệ thống"], ["reconcile", "Đối soát", "Đơn hàng, công nợ, COD, tồn kho"], ["report", "Báo cáo", "Báo cáo định kỳ từ nhiều file"], ["followup", "Nhắc việc", "Theo dõi việc còn treo"], ["other", "Việc khác", "Việc chưa có ở trên"]],
    company: "Tên công ty", companyPlaceholder: "Công ty TNHH ABC",
    phone: "Số điện thoại / Zalo", phonePlaceholder: "0912 345 678",
    other: "Việc doanh nghiệp muốn cải thiện", otherPlaceholder: "VD: nhập hoá đơn từ email",
    consent: "Tôi đồng ý để Lumi liên hệ về yêu cầu này.",
    submit: "Tư vấn miễn phí 30 phút", submitting: "Đang gửi…",
    assurances: ["Phản hồi trong 1 ngày làm việc", "Báo giá pilot đầu tiên miễn phí", "Không phải buổi chào bán"],
    honeypot: "Để trống ô này",
    email: "Email công việc", headcount: "Số nhân viên dự kiến dùng AI", budget: "Ngân sách dự kiến cho AI mỗi tháng", choose: "Chọn",
    headcountOptions: [["1-5", "1–5"], ["6-20", "6–20"], ["21-50", "21–50"], ["51-200", "51–200"], ["200+", "Trên 200"], ["unknown", "Chưa rõ"]],
    budgetOptions: [["lt20", "Dưới 20 triệu"], ["20-50", "20–50 triệu"], ["50-100", "50–100 triệu"], ["100-300", "100–300 triệu"], ["300+", "Trên 300 triệu"], ["unknown", "Chưa xác định"]],
  },
  errors: {
    required: "Vui lòng điền mục này.", other: "Vui lòng ghi việc doanh nghiệp muốn cải thiện.", choose: "Vui lòng chọn một mục.", invalid: "Email chưa đúng định dạng.", service: "Vui lòng chọn một việc.",
    phone: "Vui lòng nhập số Việt Nam 10 chữ số, bắt đầu bằng 0 hoặc +84.",
    short: "Vui lòng mô tả thêm (tối thiểu 15 ký tự) để buổi tư vấn đi thẳng vào việc.", long: "Vui lòng viết gọn dưới 800 ký tự.",
    url: "Vui lòng không chèn đường link.", company_short: "Tên công ty cần ít nhất 2 ký tự.", company_long: "Tên công ty tối đa 120 ký tự.",
    slot: "Vui lòng chọn giờ.", unavailable: "Giờ này không mở đặt lịch. Vui lòng chọn giờ khác.",
    taken: "Giờ này vừa có người đặt. Vui lòng chọn giờ khác.", consent: "Vui lòng đánh dấu ô đồng ý để chúng tôi liên hệ.",
    rate_limited: "Chưa gửi được yêu cầu. Vui lòng thử lại sau ít phút hoặc viết cho chúng tôi qua hi@runlumi.app.",
    verification: "Chưa xác minh được trình duyệt. Vui lòng tải lại trang rồi gửi lại, hoặc viết cho chúng tôi qua hi@runlumi.app.",
    too_many: "Email (hoặc số điện thoại) này đã có một lịch đang chờ xác nhận hoặc sắp diễn ra. Nếu cần đổi giờ, vui lòng viết cho chúng tôi qua hi@runlumi.app.",
    already_booked_this: "Yêu cầu cho đúng giờ này đã được gửi. Chúng tôi sẽ xác nhận qua email.", spam: "Không thể nhận biểu mẫu này.",
    already_requested: "Chúng tôi đã nhận yêu cầu từ email (hoặc số điện thoại) này và sẽ liên hệ để hẹn giờ. Nếu cần gấp, vui lòng viết cho chúng tôi qua hi@runlumi.app.",
    server: "Hệ thống của chúng tôi gặp lỗi và yêu cầu chưa được lưu. Vui lòng thử lại hoặc gửi email cho chúng tôi.",
    summary: "Vui lòng kiểm tra lại các mục được đánh dấu.",
  },
  result: {
    title: "Cảm ơn. Lumi đã nhận được yêu cầu.", lead: (email: string) => `Kỹ sư Lumi sẽ gọi hoặc nhắn Zalo trong 1 ngày làm việc để hẹn buổi tư vấn miễn phí 30 phút.${email ? ` Chúng tôi cũng sẽ gửi thông tin tới ${email}.` : ""}`,
    next: "Trước buổi tư vấn", back: "Quay lại trang FDE", reminders: "Nếu cần gấp, vui lòng viết cho chúng tôi qua hi@runlumi.app.",
  },
  manage: {
    title: "Lịch tư vấn với Lumi", when: "Thời gian", company: "Công ty", status: "Trạng thái", confirmed: "Đã đặt", cancelled: "Đã hủy",
    cancel: "Hủy lịch này", cancelHint: "Khi hủy, giờ này được mở lại cho người khác và sự kiện được gỡ khỏi lịch.",
    cancelled_ok: "Đã hủy lịch. Chúng tôi đã gửi email hủy sự kiện.", rebook: "Đặt giờ khác",
    not_found: "Link không hợp lệ. Vui lòng dùng link trong email xác nhận.", past: "Buổi tư vấn này đã bắt đầu hoặc đã qua.",
    already: "Lịch này đã được hủy trước đó.", reschedule: "Muốn đổi giờ: hủy lịch ở đây rồi đặt giờ mới.",
  },
  clients: {
    title: "Khách hàng | Lumi FDE, kỹ sư triển khai AI",
    description: "Các doanh nghiệp tại Việt Nam đã làm việc với Cloudjet Solutions, công ty phát triển Lumi, và những việc kỹ sư Lumi FDE đưa AI vào.",
    crumb: "Khách hàng", eyebrow: "Cloudjet Solutions / Lumi FDE",
    heading: "Một số doanh nghiệp đã làm việc với Cloudjet",
    lead: "Cloudjet Solutions là công ty phát triển Lumi. Các doanh nghiệp, tổ chức dưới đây đã làm việc với Cloudjet về phần mềm doanh nghiệp.",
    count: (n: number) => `${n} doanh nghiệp, tổ chức`,
    proof: "Chúng tôi chỉ công bố kết quả khi khách hàng đồng ý và số liệu được đo cùng nhau.",
    ctaTitle: "Tư vấn miễn phí 30 phút cho một quy trình", cta: "Tư vấn miễn phí 30 phút",
  },
};

export const fdeFormContent: Record<FdeLocale, typeof en> = { en, vi };
export type FdeFormCopy = typeof en;
