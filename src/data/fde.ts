// FDE (forward-deployed engineering) page copy, EN and VI as peers.
// The page sells one outcome: AI applied to a costly manual task, saving time
// and cost, measured before anyone scales it. Source: the "Lumi FDE / Kỹ thuật
// gắn với kết quả" customer deck (11.2026). Every example, timeline and
// number is an illustration and is labelled as one; nothing here is a
// customer result, price or SLA.

export type FdeLocale = "en" | "vi";

export const fdePlaybookSource = "https://www.ycombinator.com/library/Mt-the-fde-playbook-for-ai-startups-with-bob-mcgrew";

export const fdeRoutes = {
  page: { en: "/fde", vi: "/vi/fde" },
  clients: { en: "/fde/clients", vi: "/vi/fde/clients" },
} as const;

interface Pair { t: string; d: string }
interface Step { n: string; t: string; d: string }
interface Outcome { t: string; d: string; win: string }
interface Shot { src: string; alt: string; caption: string }

const en = {
  lang: "en" as FdeLocale,
  meta: {
    title: "AI that saves your team time and money | Lumi FDE",
    description: "Lumi engineers apply AI to one costly manual task in your business, on the software you already use, and measure the hours and cost saved before you scale. Book a 30-minute call.",
  },
  nav: { playbook: "Playbook", outcomes: "Outcomes", savings: "Savings", clients: "Clients", book: "Book a call", label: "FDE page" },
  hero: {
    eyebrow: "Lumi FDE · AI applied to real work",
    trend: "The forward-deployed AI playbook, applied to your business",
    lines: ["Less manual work.", "Lower cost per task.", "Proven before you scale."],
    body: "Our engineers put AI to work on one task your team repeats every day, on the software you already use, and measure the time and cost saved with you.",
    primary: "Book a 30-minute call", secondary: "Who we have worked with",
    note: "30 minutes · no product demo · bring one repetitive task",
    sheetLabel: "What you get",
    gains: [
      { t: "More done per person", d: "AI takes the repeat steps. Your team handles the exceptions." },
      { t: "Lower cost per task", d: "Fewer minutes, errors and rework on every case." },
      { t: "Proof, not promises", d: "Before-and-after numbers agreed with you, in four weeks." },
    ] as Pair[],
    sheetFoot: "Start with one task. Scale only what pays.",
  },
  strip: { label: "Cloudjet Solutions, the company behind Lumi, has worked with", more: "See the full list" },
  outcomes: {
    label: "Where AI pays off", title: "Start where your team loses the most hours.",
    body: "Tasks that repeat daily, follow rules and move data between systems pay back fastest.",
    items: [
      { t: "Reconciliation", d: "Orders matched against payouts automatically. Only mismatches reach a person.", win: "Hours back every day" },
      { t: "Request intake", d: "Emails and forms read, checked and entered into your ERP or CRM.", win: "Faster replies, no retyping" },
      { t: "Recurring reports", d: "The weekly report built from several spreadsheets, without copy and paste.", win: "On time, fewer errors" },
      { t: "Chasing exceptions", d: "Open items followed up until someone closes them, with a record of each.", win: "Nothing slips through" },
    ] as Outcome[],
    caveat: "Examples of where we usually start, not customer results.",
  },
  playbook: {
    label: "The 2026 playbook", title: "How AI actually gets into daily work.",
    body: "AI is improving far faster than businesses can put it to use; the savings sit in that gap. Closing it takes engineers fitting AI to how your team really works. That is the forward-deployed model, pioneered at Palantir and now the dominant way AI-agent startups work.",
    stat: { n: "100+", d: "Y Combinator startups hiring forward-deployed engineers, up from almost none three years earlier." },
    principles: [
      { t: "Sit where the work happens", d: "An engineer works beside the people doing the task, not from a slide deck." },
      { t: "Pick a problem leaders care about", d: "Start with a task that matters to the business, or the change won't last." },
      { t: "Gravel road first, then pave it", d: "A rough working version on real cases in weeks. Harden only what proves its value." },
      { t: "Demo on real data, on a date", d: "Progress shown to decision-makers on a fixed date, then rolled out." },
      { t: "Watch cost per outcome fall", d: "The number that matters: what each finished case costs, month after month." },
    ] as Pair[],
    source: "Adapted from “The FDE Playbook for AI Startups” with Bob McGrew, Y Combinator’s Lightcone podcast.",
  },
  images: {
    note: "AI-generated illustration",
    manual: { src: "/fde/manual-work.jpg", alt: "A small-business desk covered in printed order lists, a highlighter, invoices and a laptop showing a spreadsheet.", caption: "Where the hours go: copying between files, chats and systems." },
    reconciliation: { src: "/fde/reconciliation.jpg", alt: "The packing corner of an online shop: parcels on shelves, a laptop and a checklist on a clipboard.", caption: "Matching parcels, orders and payouts by hand is a typical first task." },
    session: { src: "/fde/working-session.jpg", alt: "Two people at a meeting table reviewing a hand-drawn process flow beside a laptop.", caption: "Week 1: we map the task with the people who do it." },
  } as Record<"manual" | "reconciliation" | "session", Shot> & { note: string },
  savings: {
    label: "Savings", title: "See what one task is worth.", body: "Enter your numbers. We check them together before any work starts.",
    cases: "Cases per month", before: "Minutes per case today", after: "Minutes per case with AI", cost: "Staff cost per hour (VND)",
    hours: "Hours saved per month", money: "Cost saved per month", year: "a year", unit: "hours",
    badge: "Illustration",
    caveat: "Illustrative arithmetic, not a customer result or a promise. It leaves out the cost of AI, review and running the system; we add those on the call.",
  },
  how: {
    label: "How it works", title: "Four weeks from first call to a measured result.",
    steps: [
      { n: "Week 1", t: "Measure", d: "We sit with the people doing the task and record today's time, volume and errors." },
      { n: "Week 2", t: "Build", d: "An engineer connects AI to the software you already use. No new system to learn." },
      { n: "Week 3", t: "Run", d: "It works on real cases. A person approves anything risky." },
      { n: "Week 4", t: "Decide", d: "Compare before and after, then scale it, adjust it or stop." },
    ] as Step[],
    promise: "If it doesn't clearly save time or cost, we say so and stop.",
    note: "Four weeks is a typical plan; your data and complexity set the real one.",
  },
  trust: {
    label: "Safe by design", title: "Your data, your control, no lock-in.",
    items: [
      { t: "Least access", d: "AI sees only the data the task needs." },
      { t: "People approve", d: "Exceptions and important decisions stay with your team." },
      { t: "Uses what you have", d: "We connect your current software instead of replacing it." },
      { t: "You own the result", d: "Workflow, tests and guide handed over. Scope and data rights in writing." },
    ] as Pair[],
  },
  book: {
    label: "Book a call", title: "Bring one task that eats your team's time.",
    body: "In 30 minutes we'll tell you whether AI can save on it, roughly how much, and what a small first trial looks like.",
    prep: { t: "Bring", items: ["The task, with 5–10 real examples (sensitive data removed)", "Rough cases per month and minutes per case", "The software involved"] },
    after: { t: "You leave with", items: ["A clear yes or no: is it worth automating?", "A rough estimate of the hours and cost at stake", "A four-week trial plan with a clear measure of success"] },
    email: "Prefer email? Write to",
  },
  disclaimer: "Examples, timelines and calculations on this page are illustrations. Results, prices and integrations are confirmed per project.",
};

const vi: typeof en = {
  lang: "vi",
  meta: {
    title: "AI giúp đội ngũ tiết kiệm thời gian và chi phí | Lumi FDE",
    description: "Kỹ sư Lumi đưa AI vào một việc thủ công tốn kém của doanh nghiệp, trên phần mềm bạn đang dùng, và đo số giờ, chi phí tiết kiệm được trước khi mở rộng. Đặt lịch trao đổi 30 phút.",
  },
  nav: { playbook: "Cách làm 2026", outcomes: "Hiệu quả", savings: "Tiết kiệm", clients: "Khách hàng", book: "Đặt lịch", label: "Trang FDE" },
  hero: {
    eyebrow: "Lumi FDE · Đưa AI vào việc thật",
    trend: "Mô hình triển khai AI kiểu FDE, áp dụng cho doanh nghiệp bạn",
    lines: ["Bớt việc thủ công.", "Giảm chi phí mỗi việc.", "Đo được rồi mới mở rộng."],
    body: "Kỹ sư của chúng tôi đưa AI vào một việc đội của bạn lặp lại mỗi ngày, trên phần mềm đang dùng, và cùng bạn đo thời gian, chi phí tiết kiệm được.",
    primary: "Đặt lịch trao đổi 30 phút", secondary: "Khách hàng đã làm việc cùng",
    note: "30 phút · không cần demo · mang theo một việc lặp lại",
    sheetLabel: "Bạn nhận được",
    gains: [
      { t: "Mỗi người làm được nhiều hơn", d: "AI lo các bước lặp lại. Đội của bạn xử lý ngoại lệ." },
      { t: "Chi phí mỗi việc thấp hơn", d: "Ít phút hơn, ít lỗi hơn, ít làm lại hơn trên từng ca." },
      { t: "Bằng chứng, không phải lời hứa", d: "Số liệu trước và sau thống nhất cùng bạn, trong bốn tuần." },
    ],
    sheetFoot: "Bắt đầu từ một việc. Chỉ mở rộng khi có lời.",
  },
  strip: { label: "Cloudjet Solutions, công ty phát triển Lumi, đã làm việc với", more: "Xem toàn bộ danh sách" },
  outcomes: {
    label: "AI hiệu quả ở đâu", title: "Bắt đầu từ nơi đội của bạn mất nhiều giờ nhất.",
    body: "Việc lặp lại hằng ngày, có quy tắc và chuyển dữ liệu giữa các hệ thống cho hiệu quả nhanh nhất.",
    items: [
      { t: "Đối soát", d: "Đơn hàng tự đối chiếu với tiền về. Chỉ khoản lệch mới cần người xem.", win: "Lấy lại nhiều giờ mỗi ngày" },
      { t: "Tiếp nhận yêu cầu", d: "Email, biểu mẫu được đọc, kiểm tra và nhập vào ERP hoặc CRM.", win: "Phản hồi nhanh, không nhập lại" },
      { t: "Báo cáo định kỳ", d: "Báo cáo tuần tổng hợp từ nhiều file, không cần chép dán.", win: "Đúng hạn, ít sai sót" },
      { t: "Theo dõi ngoại lệ", d: "Việc còn treo được nhắc tới khi có người đóng, kèm ghi nhận từng lần.", win: "Không việc nào bị sót" },
    ],
    caveat: "Ví dụ về nơi chúng tôi thường bắt đầu, không phải kết quả khách hàng.",
  },
  playbook: {
    label: "Cách làm của năm 2026", title: "AI thực sự đi vào công việc hằng ngày như thế nào.",
    body: "AI tiến bộ nhanh hơn nhiều so với tốc độ doanh nghiệp kịp đưa vào dùng; phần tiết kiệm nằm ở khoảng cách đó. Muốn thu hẹp nó, cần kỹ sư may đo AI theo cách đội của bạn thực sự làm việc. Đó là mô hình kỹ sư đồng hành (FDE), khởi nguồn từ Palantir và nay là cách làm phổ biến nhất của các startup AI agent.",
    stat: { n: "100+", d: "startup của Y Combinator tuyển kỹ sư FDE, từ gần như con số 0 ba năm trước đó." },
    principles: [
      { t: "Ngồi cạnh nơi công việc diễn ra", d: "Kỹ sư làm cạnh người đang làm việc đó, không phải qua slide." },
      { t: "Chọn việc lãnh đạo quan tâm", d: "Bắt đầu từ việc quan trọng với doanh nghiệp, nếu không thay đổi sẽ không bền." },
      { t: "Làm đường đất trước, trải nhựa sau", d: "Bản chạy được trên ca thật trong vài tuần. Chỉ hoàn thiện phần đã chứng minh giá trị." },
      { t: "Demo bằng dữ liệu thật, đúng hẹn", d: "Kết quả trình bày với người quyết định vào ngày đã hẹn, rồi mới triển khai rộng." },
      { t: "Theo dõi chi phí mỗi kết quả giảm dần", d: "Con số quan trọng: chi phí cho mỗi ca hoàn thành, qua từng tháng." },
    ],
    source: "Phỏng theo “The FDE Playbook for AI Startups” với Bob McGrew, podcast Lightcone của Y Combinator.",
  },
  images: {
    note: "Ảnh minh họa tạo bằng AI",
    manual: { src: "/fde/manual-work.jpg", alt: "Bàn làm việc của một doanh nghiệp nhỏ với danh sách đơn hàng in sẵn, bút dạ quang, hóa đơn và laptop mở bảng tính.", caption: "Thời gian trôi đi ở đâu: chép qua lại giữa file, tin nhắn và hệ thống." },
    reconciliation: { src: "/fde/reconciliation.jpg", alt: "Góc đóng gói của một shop online: kệ thùng hàng, laptop và danh sách kiểm tra trên bìa kẹp.", caption: "Đối chiếu kiện hàng, đơn và tiền về bằng tay là việc thường được chọn đầu tiên." },
    session: { src: "/fde/working-session.jpg", alt: "Hai người bên bàn họp xem sơ đồ quy trình vẽ tay cạnh laptop.", caption: "Tuần 1: cùng người làm việc đó vẽ lại quy trình." },
  },
  savings: {
    label: "Tiết kiệm", title: "Xem một việc đáng giá bao nhiêu.", body: "Nhập số liệu của bạn. Chúng ta kiểm tra lại cùng nhau trước khi bắt tay làm.",
    cases: "Số ca mỗi tháng", before: "Phút mỗi ca hiện nay", after: "Phút mỗi ca khi có AI", cost: "Chi phí nhân sự mỗi giờ (VND)",
    hours: "Giờ tiết kiệm mỗi tháng", money: "Chi phí tiết kiệm mỗi tháng", year: "mỗi năm", unit: "giờ",
    badge: "Minh họa",
    caveat: "Phép tính minh họa, không phải kết quả khách hàng hay cam kết. Chưa trừ chi phí AI, kiểm tra và vận hành; những khoản này chúng ta tính cùng nhau trong buổi trao đổi.",
  },
  how: {
    label: "Cách làm", title: "Bốn tuần từ buổi đầu tới kết quả đo được.",
    steps: [
      { n: "Tuần 1", t: "Đo", d: "Làm cùng người đang làm việc đó, ghi lại thời gian, khối lượng và lỗi hiện tại." },
      { n: "Tuần 2", t: "Xây", d: "Kỹ sư kết nối AI với phần mềm bạn đang dùng. Không thêm hệ thống mới phải học." },
      { n: "Tuần 3", t: "Chạy", d: "Chạy trên ca thật. Việc rủi ro luôn có người duyệt." },
      { n: "Tuần 4", t: "Quyết định", d: "So trước và sau, rồi mở rộng, điều chỉnh hoặc dừng." },
    ],
    promise: "Nếu không tiết kiệm rõ thời gian hay chi phí, chúng tôi nói thẳng và dừng.",
    note: "Bốn tuần là kế hoạch thường gặp; dữ liệu và độ phức tạp quyết định thời gian thực tế.",
  },
  trust: {
    label: "An toàn từ đầu", title: "Dữ liệu của bạn, quyền của bạn, không bị phụ thuộc.",
    items: [
      { t: "Quyền vừa đủ", d: "AI chỉ thấy dữ liệu mà việc đó cần." },
      { t: "Người duyệt", d: "Ngoại lệ và quyết định quan trọng vẫn do đội của bạn." },
      { t: "Dùng thứ đang có", d: "Kết nối phần mềm hiện tại thay vì thay thế." },
      { t: "Bạn sở hữu kết quả", d: "Bàn giao quy trình, kịch bản thử và hướng dẫn. Phạm vi và quyền dữ liệu ghi rõ bằng văn bản." },
    ],
  },
  book: {
    label: "Đặt lịch", title: "Mang đến một việc đang ngốn thời gian của đội bạn.",
    body: "Trong 30 phút, chúng tôi cho bạn biết AI có giúp tiết kiệm được không, khoảng bao nhiêu, và thử nghiệm đầu tiên trông thế nào.",
    prep: { t: "Chuẩn bị", items: ["Việc đó, kèm 5–10 ví dụ thật (đã ẩn dữ liệu nhạy cảm)", "Ước tính số ca mỗi tháng và số phút mỗi ca", "Phần mềm đang dùng"] },
    after: { t: "Sau buổi trao đổi", items: ["Câu trả lời rõ: việc này có đáng tự động hóa không?", "Ước tính số giờ và chi phí có thể tiết kiệm", "Kế hoạch thử bốn tuần với tiêu chí đo rõ ràng"] },
    email: "Muốn trao đổi qua email? Viết cho",
  },
  disclaimer: "Ví dụ, tiến độ và phép tính trên trang này đều là minh họa. Kết quả, giá và tích hợp được xác nhận theo từng dự án.",
};

export const fdeContent = { en, vi } as const;
export type FdeCopy = typeof en;
