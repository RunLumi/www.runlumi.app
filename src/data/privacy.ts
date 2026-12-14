// Privacy notice for the public pages of runlumi.app and the Lumi FDE request
// form (/privacy, /vi/privacy), added 2026-12-14. Cloudflare allows its
// Invisible Turnstile mode only when the site's privacy policy cites the
// Turnstile Privacy Addendum (TURNSTILE_ADDENDUM_URL); keep that section.
// Every statement here must match what the code does: update this file when
// the form, analytics or the services that receive form data change.
import type { CompanyLocale } from "./company";

export const privacyRoutes = { en: "/privacy", vi: "/vi/privacy" } as const;
export const PRIVACY_UPDATED = "2026-12-14";
export const TURNSTILE_ADDENDUM_URL = "https://www.cloudflare.com/turnstile-privacy-policy/";

export interface PrivacySection { id: string; heading: string; body: string[]; items?: string[] }

const en = {
  title: "Privacy notice | Lumi",
  description: "What runlumi.app and the Lumi FDE consultation form collect, why, which services process it, and how to ask us to change or delete it.",
  crumb: "Privacy",
  heading: "Privacy notice",
  lead: "This notice covers the public pages of runlumi.app and the form for requesting a Lumi FDE consultation. It does not cover job applications or Lumi products; write to us for those.",
  updatedLabel: "Updated",
  sections: [
    {
      id: "who", heading: "Who is responsible",
      body: ["CLOUDJET SOLUTIONS PTE. LTD. (Singapore, UEN 201708398E), which develops Lumi, with its Vietnam operations office in Ho Chi Minh City. Contact: hi@runlumi.app."],
    },
    {
      id: "form", heading: "What the consultation form collects",
      body: ["When you send the form we receive:"],
      items: [
        "The task you chose and anything you wrote about it.",
        "Your company name and phone or Zalo number.",
        "Your agreement that Lumi may contact you about this request.",
        "Where your visit came from: the ad click identifier, campaign tags or referring site. Your browser keeps this for 30 days so a later visit can still be credited.",
        "A one-way hash of your connection's IP address and the date, used only to limit repeated requests.",
      ],
    },
    {
      id: "use", heading: "How we use it",
      body: ["To call or message you about the consultation you asked for, to prepare it, to stop spam and abuse, and to see which pages and ads bring requests. We do not sell it. If you ask us not to contact you, we record that and stop."],
    },
    {
      id: "services", heading: "Services that process it",
      body: ["We use these services to run the site and handle requests:"],
      items: [
        "Cloudflare hosts the site and stores requests in our database.",
        "Our team receives a notice of each request in Lark, our team chat.",
        "Google Analytics and Google Ads count visits, form steps (the task card chosen and which fields had errors, never what you typed) and completed requests. Your company name and phone number are not sent to Google.",
      ],
    },
    {
      id: "turnstile", heading: "Bot check (Cloudflare Turnstile)",
      body: [
        "When you send the form, Cloudflare Turnstile checks that the request comes from a person and not an automated program. It usually runs without showing anything. To do this, Cloudflare processes information about your browser and connection under its own terms.",
        "Cloudflare's processing for Turnstile is described in the Cloudflare Turnstile Privacy Addendum.",
      ],
    },
    {
      id: "keep", heading: "How long we keep it",
      body: ["We keep a request while it is useful for our work with your business. If you ask, we delete it, unless a law requires us to keep part of it."],
    },
    {
      id: "rights", heading: "Your choices",
      body: ["Write to hi@runlumi.app to see the information we hold about your request, correct it, delete it, or ask us to stop contacting you. You can also block analytics in your browser; the form still works."],
    },
  ] as PrivacySection[],
  addendumLink: "Cloudflare Turnstile Privacy Addendum",
};

const vi: typeof en = {
  title: "Chính sách quyền riêng tư | Lumi",
  description: "runlumi.app và form đăng ký tư vấn Lumi FDE thu thập thông tin gì, để làm gì, dịch vụ nào xử lý, và cách yêu cầu sửa hoặc xoá.",
  crumb: "Quyền riêng tư",
  heading: "Chính sách quyền riêng tư",
  lead: "Chính sách này áp dụng cho các trang công khai của runlumi.app và form đăng ký tư vấn Lumi FDE. Chính sách không áp dụng cho hồ sơ ứng tuyển hay các sản phẩm Lumi; với những phần đó, vui lòng liên hệ chúng tôi.",
  updatedLabel: "Cập nhật",
  sections: [
    {
      id: "who", heading: "Đơn vị chịu trách nhiệm",
      body: ["CLOUDJET SOLUTIONS PTE. LTD. (Singapore, UEN 201708398E), đơn vị phát triển Lumi, có văn phòng vận hành tại TP. Hồ Chí Minh. Liên hệ: hi@runlumi.app."],
    },
    {
      id: "form", heading: "Form đăng ký tư vấn thu thập gì",
      body: ["Khi doanh nghiệp gửi form, chúng tôi nhận:"],
      items: [
        "Việc cần cải thiện đã chọn và nội dung mô tả thêm (nếu có).",
        "Tên công ty và số điện thoại hoặc Zalo.",
        "Xác nhận đồng ý để Lumi liên hệ về yêu cầu này.",
        "Nguồn của lượt truy cập: mã lượt nhấp quảng cáo, thẻ chiến dịch hoặc trang giới thiệu. Trình duyệt giữ thông tin này 30 ngày để lần truy cập sau vẫn ghi nhận đúng nguồn.",
        "Mã băm một chiều của địa chỉ IP kèm ngày, chỉ dùng để giới hạn số lần gửi lặp lại.",
      ],
    },
    {
      id: "use", heading: "Chúng tôi dùng thông tin để làm gì",
      body: ["Để gọi hoặc nhắn tin về buổi tư vấn doanh nghiệp đã đăng ký, chuẩn bị buổi tư vấn, chặn thư rác và lạm dụng, và biết trang hay quảng cáo nào mang lại yêu cầu. Chúng tôi không bán thông tin này. Khi doanh nghiệp yêu cầu ngừng liên hệ, chúng tôi ghi nhận và dừng."],
    },
    {
      id: "services", heading: "Dịch vụ xử lý thông tin",
      body: ["Chúng tôi dùng các dịch vụ sau để vận hành website và xử lý yêu cầu:"],
      items: [
        "Cloudflare: lưu trữ website và cơ sở dữ liệu chứa các yêu cầu.",
        "Lark: nhóm chat nội bộ, nơi đội ngũ nhận thông báo khi có yêu cầu mới.",
        "Google Analytics và Google Ads: đếm lượt truy cập, các bước điền form (việc đã chọn và trường nào bị lỗi, không bao giờ gồm nội dung đã nhập) và số yêu cầu gửi thành công. Tên công ty và số điện thoại không được gửi cho Google.",
      ],
    },
    {
      id: "turnstile", heading: "Kiểm tra chống bot (Cloudflare Turnstile)",
      body: [
        "Khi doanh nghiệp gửi form, Cloudflare Turnstile kiểm tra yêu cầu đến từ người thật chứ không phải chương trình tự động. Thường thì bước này chạy ngầm, không hiện gì trên màn hình. Để kiểm tra, Cloudflare xử lý thông tin về trình duyệt và kết nối theo điều khoản của Cloudflare.",
        "Cách Cloudflare xử lý dữ liệu cho Turnstile được mô tả trong Phụ lục quyền riêng tư Cloudflare Turnstile (Turnstile Privacy Addendum).",
      ],
    },
    {
      id: "keep", heading: "Thời gian lưu",
      body: ["Chúng tôi giữ yêu cầu trong thời gian còn cần cho việc làm với doanh nghiệp. Khi được yêu cầu, chúng tôi xoá, trừ phần pháp luật buộc phải giữ."],
    },
    {
      id: "rights", heading: "Quyền của doanh nghiệp",
      body: ["Viết cho hi@runlumi.app để xem thông tin chúng tôi đang giữ về yêu cầu, sửa, xoá, hoặc yêu cầu ngừng liên hệ. Doanh nghiệp cũng có thể chặn công cụ đo lường trong trình duyệt; form vẫn hoạt động bình thường."],
    },
  ],
  addendumLink: "Phụ lục quyền riêng tư Cloudflare Turnstile",
};

export const privacyContent: Record<CompanyLocale, typeof en> = { en, vi };
