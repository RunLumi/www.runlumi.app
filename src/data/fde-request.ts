// Copy for the stand-alone request page (owner, 2026-12-08): the Google Ads
// landing page that opens straight on the FDE request form, with the trust
// signals next to it (client logos, what happens after sending, company
// identity). The long story stays on /fde.
import type { FdeLocale } from "./fde";

export const fdeRequestRoutes = { en: "/fde/request", vi: "/vi/fde/request" } as const;

const en = {
  meta: {
    title: "Free 30-minute consultation | Lumi FDE",
    description: "Tell Lumi which repetitive task costs your team the most (quotes, email orders, reconciliation, reports). An engineer calls you within one working day for a free 30-minute consultation.",
  },
  h1: "Book a free 30-minute AI deployment consultation",
  next: {
    title: "After you send it",
    steps: [
      "A Lumi engineer calls or messages you on Zalo within one working day to set a time.",
      "A 30-minute consultation on that task: volume, time per case, the software you use.",
      "If it fits, a free quote for the first pilot, with a clear scope and stop point.",
    ],
  },
  promises: ["Your details are used only to contact you about this request.", "Not a sales pitch."],
  clients: "Businesses that have worked with Lumi",
  more: "See how Lumi works",
  email: "Prefer email? Write to",
};

const vi: typeof en = {
  meta: {
    title: "Tư vấn miễn phí 30 phút | Lumi FDE",
    description: "Cho Lumi biết việc lặp lại nào đang tốn kém nhất (báo giá, nhập đơn từ email, đối soát, báo cáo). Kỹ sư Lumi gọi lại trong 1 ngày làm việc để tư vấn miễn phí 30 phút.",
  },
  h1: "Đăng ký tư vấn triển khai AI miễn phí 30 phút",
  next: {
    title: "Sau khi gửi",
    steps: [
      "Kỹ sư Lumi gọi hoặc nhắn Zalo trong 1 ngày làm việc để hẹn giờ.",
      "Tư vấn 30 phút về đúng việc đó: số lượng, thời gian mỗi lượt, phần mềm đang dùng.",
      "Nếu phù hợp, doanh nghiệp nhận báo giá pilot đầu tiên miễn phí, có phạm vi và điểm dừng rõ ràng.",
    ],
  },
  promises: ["Thông tin chỉ dùng để liên hệ về yêu cầu này.", "Không phải buổi chào bán."],
  clients: "Doanh nghiệp đã làm việc cùng Lumi",
  more: "Xem cách Lumi triển khai",
  email: "Muốn trao đổi qua email? Viết cho",
};

export const fdeRequestContent: Record<FdeLocale, typeof en> = { en, vi };
