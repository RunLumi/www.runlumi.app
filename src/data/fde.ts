// FDE (forward-deployed engineering) page copy, EN and VI as peers.
// The page sells one outcome: AI applied to a costly manual task, saving time
// and cost, measured before anyone scales it. Source: the "Lumi FDE / Kỹ thuật
// gắn với kết quả" customer deck (11.2026). Every example, timeline and
// number is an illustration and is labelled as one; nothing here is a
// customer result, price or SLA.

export type FdeLocale = "en" | "vi";

/** Last substantive content update (ISO date): shown on the page, in JSON-LD and the sitemap. */
export const fdeUpdated = "2026-11-30";

export const fdeRoutes = {
  page: { en: "/fde", vi: "/vi/fde" },
  clients: { en: "/fde/clients", vi: "/vi/fde/clients" },
} as const;

interface Pair { t: string; d: string }
interface Step { n: string; t: string; d: string }
interface Outcome { t: string; d: string; win: string }
interface Shot { alt: string; caption: string }
interface Offer { t: string; time: string; d: string; get: string; steps?: string }
interface Qa { q: string; a: string }
interface AgentStep { t: string; d: string; chips?: string[]; tool?: string; score?: number }

const en = {
  lang: "en" as FdeLocale,
  meta: {
    title: "Lumi FDE: Your AI engineering team in Vietnam",
    description: "AI deployment for established businesses without an internal AI engineering team. Lumi engineers improve one costly workflow on your existing software. Book a free call.",
  },
  nav: { playbook: "How we work", outcomes: "Outcomes", savings: "Savings", clients: "Clients", book: "Book a call", label: "FDE page" },
  hero: {
    eyebrow: "Lumi FDE · AI applied to real work",
    trend: "For business owners in Vietnam without an internal AI engineering team",
    lines: ["Your AI engineering team.", "Without hiring one.", "Start with one important workflow."],
    body: "Our engineers work beside your team to improve a costly business workflow on the software you already use. Measure the result, then maintain and expand what works.",
    primary: "Book a free 30-minute call", secondary: "See how it works",
    note: "Free 30-minute call · not a sales pitch · bring one repetitive task",
    sheetLabel: "What you get",
    gains: [
      { t: "More done per person", d: "AI takes the repeat steps. Your team handles the exceptions." },
      { t: "Better commercial outcomes", d: "Faster quotations, fewer errors and better control of cost and margin." },
      { t: "Proof, not promises", d: "Before-and-after numbers on your own data, agreed with you before any rollout." },
    ] as Pair[],
    sheetFoot: "Start with one task. Scale only what pays.",
  },
  agent: {
    label: "AI handling one request", tag: "Illustration", caseLine: "Request A-1042 · incoming email",
    steps: [
      { t: "Read", d: "The customer asks to move delivery to 12 December." },
      { t: "Extract", d: "Fields pulled from the email", chips: ["Order A-1042", "New date 12/12", "Customer: Sen Trading"] },
      { t: "Check", d: "Order found in the ERP · stock available · no fee", tool: "erp.find_order" },
      { t: "Decide", d: "97% sure, above the 90% bar agreed with you", score: 97 },
      { t: "Act", d: "ERP updated · reply sent to the customer", tool: "erp.update_order" },
      { t: "Log", d: "Every step saved for review" },
    ] as AgentStep[],
    done: "Done in", seconds: "s", manual: "By hand: about 6 minutes",
    exception: { t: "Request A-1043", d: "Amount doesn't match the invoice. Sent to Lan to approve." },
    replay: "Replay",
  },
  evals: {
    tag: "Illustration", title: "Tested on 100 real past cases before launch",
    ok: "Handled correctly", human: "Sent to a person", result: "96 correct · 4 to a person · 0 wrong",
    bar: "Go-live bar agreed with you: at least 95% correct, the rest to a person, none wrong.",
  },
  strip: { label: "Cloudjet Solutions, the company behind Lumi, has worked with", more: "See the full list" },
  outcomes: {
    label: "Where AI pays off", title: "Start where delays and errors cost your business.",
    body: "We focus on established distributors and other B2B operators with existing digital records. Choose a repeatable workflow that affects revenue, margin, speed or cost.",
    items: [
      { t: "Quotation and product matching", d: "Turn customer requirements into a draft quote, check specifications, stock and margin against approved records, then send to your team for approval.", win: "Faster quotes, better margin control" },
      { t: "Request intake", d: "Emails and forms read, checked and entered into your ERP or CRM.", win: "Faster replies, no retyping" },
      { t: "Recurring reports", d: "The weekly report built from several spreadsheets, without copy and paste.", win: "On time, fewer errors" },
      { t: "Chasing exceptions", d: "Open items followed up until someone closes them, with a record of each.", win: "Every open item has an owner and a record" },
    ] as Outcome[],
    caveat: "Illustrative workflows, not customer results or confirmed integrations.",
  },
  playbook: {
    label: "How we work", title: "How AI actually gets into daily work.",
    body: "FDE means forward-deployed engineering: a Lumi engineer works beside the people who do the task, fits AI to how they really work, and stays until it runs.",
    principles: [
      { t: "Sit where the work happens", d: "An engineer works beside the people doing the task, not from a slide deck." },
      { t: "Start where it matters", d: "We start with a task your leadership cares about, so the change lasts." },
      { t: "Working version first, polish later", d: "A version that runs on your real cases within weeks. We only polish what proves its value." },
      { t: "Results on a set date", d: "You see it working on your own data on a date we agree, before any wider rollout." },
      { t: "Cost per case keeps falling", d: "We track what each finished case costs, month after month." },
    ] as Pair[],
  },
  images: {
    manual: { alt: "A small-business desk covered in printed order lists, a highlighter, invoices and a laptop showing a spreadsheet.", caption: "Where the hours go: copying between files, chats and systems." },
    reconciliation: { alt: "The packing corner of an online shop: parcels on shelves, a laptop and a checklist on a clipboard.", caption: "Matching parcels, orders and payouts by hand is a typical first task." },
    session: { alt: "Two people at a meeting table reviewing a hand-drawn process flow beside a laptop.", caption: "Mapping the task on paper comes before any AI." },
    pairing: { alt: "An engineer with code on his laptop points at a spreadsheet while an operations colleague holds an invoice, in a busy back office.", caption: "The engineer sits at the desk where the work happens." },
  } as Record<"manual" | "reconciliation" | "session" | "pairing", Shot>,
  savings: {
    label: "Savings", title: "See what one task is worth.", body: "Enter your numbers. We check them together before any work starts.",
    cases: "Cases per month", before: "Minutes per case today", after: "Minutes per case with AI", cost: "Staff cost per hour (VND)", costHint: "Monthly salary ÷ working hours: about 176 for a 5-day week, 208 for 6 days.",
    hours: "Hours saved per month", money: "Cost saved per month", year: "a year", unit: "hours", today: "Today", withAi: "With AI", perCase: "min per case",
    badge: "Illustration",
    caveat: "Illustrative arithmetic, not a customer result or a promise. It leaves out the cost of AI, review and running the system; we add those on the call.",
  },
  offers: {
    label: "Ways to start", title: "Start small. Scale only what's proven.",
    items: [
      { t: "AI assessment", time: "1–2 weeks", d: "We map one task with your team, measure today's time, cost and errors, and tell you what AI can realistically save.", get: "A go or no-go report, with the numbers" },
      { t: "Deployment sprint", time: "4 weeks", d: "An engineer builds it on the software you already use and runs it on real cases, with a person approving anything risky.", get: "Before-and-after results on your own data", steps: "Week 1 measure · 2 build · 3 run · 4 decide" },
      { t: "Run and scale", time: "Monthly", d: "We keep it accurate as your work changes, then take on the next task, reusing what we have built.", get: "Monitoring, fixes and new tasks on one plan" },
    ] as Offer[],
    promise: "If a step does not demonstrate enough business value, we say so and stop.",
    note: "Each step has a fixed scope and price, agreed in writing before work starts.",
  },
  trust: {
    label: "Safe by design", title: "Your data, your control, no lock-in.",
    items: [
      { t: "Least access", d: "AI sees only the data the task needs." },
      { t: "People approve", d: "Exceptions and important decisions stay with your team." },
      { t: "Tested before it goes live", d: "We test AI on your real cases and agree the accuracy bar with you before launch." },
      { t: "No lock-in", d: "Your software stays. We pick the AI model per task, and hand over the workflow, tests and guide as agreed in writing." },
    ] as Pair[],
  },
  faq: {
    label: "Questions", title: "What people ask before they book.",
    items: [
      { q: "What is FDE (forward-deployed engineering)?", a: "A Lumi engineer works inside your operations, beside the people who do a task, and builds AI into that task on the software you already use, then measures the result. Lumi offers FDE to businesses in Vietnam and Southeast Asia, from Ho Chi Minh City." },
      { q: "Do we need our own IT team?", a: "No. Lumi is designed for established businesses whose owner or CEO can approve a deployment and whose staff use existing software or digital records, but who lack an internal team capable of independently deploying and operating AI. A small IT or ERP team is welcome; we work alongside them and the process owner." },
      { q: "What does the first call cost?", a: "Nothing. In 30 minutes we decide together whether a next step makes sense for your business." },
      { q: "What does it cost after the call?", a: "Each step has a fixed scope and price, quoted in writing before work starts. After each step you decide whether to continue." },
      { q: "Do we have to replace our software?", a: "No. We connect what you already use: email, spreadsheets, chat, your ERP or CRM. If a system can't be connected, we tell you on the call." },
      { q: "Is our data safe?", a: "AI sees only the data the task needs. Where data is stored, which AI services may process it and who has access are written into the agreement before we start." },
      { q: "What if the AI gets something wrong?", a: "Anything risky goes to a person for approval, and we measure accuracy on your real cases before and after launch." },
      { q: "How much of our team's time does it take?", a: "Mostly time from the person who does the task today: showing us real examples, then reviewing results with us." },
      { q: "How soon will we see results?", a: "A sprint shows before-and-after numbers in about four weeks. If the value isn't there, we stop early." },
    ] as Qa[],
  },
  book: {
    label: "Book a call", title: "Bring one workflow that costs your business money.",
    body: "In 30 minutes we'll assess whether AI is a fit, which business outcome to measure, and what a small first trial could look like.",
    prep: { t: "Bring", items: ["The task, with 5–10 real examples (sensitive data removed)", "Rough cases per month and minutes per case", "The software involved"] },
    after: { t: "You leave with", items: ["A first answer: is this task a good fit for AI?", "A rough range of the hours and cost at stake", "If it fits, the next step and how success will be measured"] },
    email: "Prefer email? Write to",
    identity: "Cloudjet Solutions (Lumi) · Singapore company 201708398E · Ho Chi Minh City office: F Central, 16A Lê Hồng Phong, District 10 · Tax ID 0312033924",
  },
  updated: "Updated",
  disclaimer: "Examples, timelines and calculations on this page are illustrations. Results, prices and integrations are confirmed per project.",
};

const vi: typeof en = {
  lang: "vi",
  meta: {
    title: "Lumi FDE – Đội ngũ kỹ sư AI cho doanh nghiệp Việt Nam",
    description: "Triển khai AI cho doanh nghiệp đã hoạt động ổn định nhưng chưa có đội ngũ kỹ sư AI riêng. Kỹ sư Lumi cải thiện một quy trình trên phần mềm đang dùng. Đặt lịch miễn phí.",
  },
  nav: { playbook: "Cách chúng tôi làm", outcomes: "Hiệu quả", savings: "Tiết kiệm", clients: "Khách hàng", book: "Đặt lịch", label: "Trang FDE" },
  hero: {
    eyebrow: "Lumi FDE · Đưa AI vào việc thật",
    trend: "Dành cho chủ doanh nghiệp tại Việt Nam chưa có đội ngũ kỹ sư AI riêng",
    lines: ["Đội ngũ kỹ sư AI của doanh nghiệp.", "Không cần tự tuyển cả đội.", "Bắt đầu từ một quy trình quan trọng."],
    body: "Kỹ sư Lumi làm việc cùng đội ngũ của anh/chị, cải thiện một quy trình tốn kém ngay trên phần mềm đang dùng. Đo kết quả thực tế trước, rồi duy trì và mở rộng phần có hiệu quả.",
    primary: "Đặt lịch trao đổi miễn phí 30 phút", secondary: "Xem cách triển khai",
    note: "Miễn phí 30 phút · không phải buổi chào bán · mang theo một việc lặp lại",
    sheetLabel: "Anh/chị nhận được",
    gains: [
      { t: "Mỗi người làm được nhiều hơn", d: "AI lo các bước lặp lại. Đội ngũ của anh/chị xử lý ngoại lệ." },
      { t: "Hiệu quả kinh doanh tốt hơn", d: "Báo giá nhanh hơn, ít sai sót và kiểm soát tốt hơn chi phí, biên lợi nhuận." },
      { t: "Có số liệu, không chỉ lời hứa", d: "Số liệu trước và sau trên dữ liệu của anh/chị, thống nhất trước khi triển khai rộng." },
    ],
    sheetFoot: "Bắt đầu từ một việc. Chỉ mở rộng khi đã thấy hiệu quả.",
  },
  agent: {
    label: "AI xử lý một yêu cầu", tag: "Minh họa", caseLine: "Yêu cầu A-1042 · email đến",
    steps: [
      { t: "Đọc", d: "Khách xin dời ngày giao sang 12/12." },
      { t: "Trích xuất", d: "Thông tin lấy từ email", chips: ["Đơn A-1042", "Ngày mới 12/12", "Khách: Công ty Sen"] },
      { t: "Kiểm tra", d: "Tìm thấy đơn trong ERP · còn hàng · không phát sinh phí", tool: "erp.find_order" },
      { t: "Quyết định", d: "Chắc chắn 97%, cao hơn mức 90% đã thống nhất với anh/chị", score: 97 },
      { t: "Thực hiện", d: "Đã cập nhật ERP · đã trả lời khách", tool: "erp.update_order" },
      { t: "Ghi nhận", d: "Mọi bước được lưu để kiểm tra lại" },
    ],
    done: "Xong trong", seconds: "giây", manual: "Làm tay: khoảng 6 phút",
    exception: { t: "Yêu cầu A-1043", d: "Số tiền lệch hóa đơn. Đã chuyển chị Lan duyệt." },
    replay: "Xem lại",
  },
  evals: {
    tag: "Minh họa", title: "Thử trên 100 yêu cầu thật trước khi đưa vào dùng",
    ok: "Xử lý đúng", human: "Chuyển người duyệt", result: "96 đúng · 4 chuyển người · 0 sai",
    bar: "Ngưỡng đưa vào dùng đã thống nhất: ít nhất 95% đúng, còn lại chuyển người, không yêu cầu nào sai.",
  },
  strip: { label: "Cloudjet Solutions, công ty phát triển Lumi, đã làm việc với", more: "Xem toàn bộ danh sách" },
  outcomes: {
    label: "AI hiệu quả ở đâu", title: "Bắt đầu từ nơi chậm trễ và sai sót gây tổn thất.",
    body: "Chúng tôi ưu tiên doanh nghiệp phân phối và các doanh nghiệp B2B đã có dữ liệu số. Chọn một quy trình lặp lại ảnh hưởng đến doanh thu, biên lợi nhuận, tốc độ hoặc chi phí.",
    items: [
      { t: "Báo giá và chọn sản phẩm", d: "Từ yêu cầu của khách, lập báo giá nháp, kiểm tra thông số, tồn kho và biên lợi nhuận theo dữ liệu được phép dùng, rồi chuyển đội ngũ duyệt.", win: "Báo giá nhanh, kiểm soát biên lợi nhuận" },
      { t: "Tiếp nhận yêu cầu", d: "Email, biểu mẫu được đọc, kiểm tra và nhập vào ERP hoặc CRM.", win: "Phản hồi nhanh, không nhập lại" },
      { t: "Báo cáo định kỳ", d: "Báo cáo tuần tổng hợp từ nhiều file, không cần chép dán.", win: "Đúng hạn, ít sai sót" },
      { t: "Theo dõi ngoại lệ", d: "Việc còn treo được nhắc tới khi có người đóng, kèm ghi nhận từng lần.", win: "Việc còn treo nào cũng có người phụ trách và lịch sử theo dõi" },
    ],
    caveat: "Các quy trình minh họa, không phải kết quả khách hàng hay tích hợp đã xác nhận.",
  },
  playbook: {
    label: "Cách chúng tôi làm", title: "AI thực sự đi vào công việc hằng ngày như thế nào.",
    body: "FDE (forward-deployed engineering): kỹ sư Lumi làm việc cùng chính những người đang làm việc đó, điều chỉnh AI theo đúng cách đội ngũ làm, và ở lại tới khi hệ thống chạy ổn.",
    principles: [
      { t: "Làm ngay tại nơi công việc diễn ra", d: "Kỹ sư làm cạnh người đang làm việc đó, không phải qua slide." },
      { t: "Bắt đầu từ việc quan trọng", d: "Chọn việc mà lãnh đạo doanh nghiệp quan tâm, để thay đổi được duy trì." },
      { t: "Chạy được trước, hoàn thiện sau", d: "Bản chạy được trên trường hợp thật của anh/chị trong vài tuần. Chỉ hoàn thiện phần đã chứng minh giá trị." },
      { t: "Trình bày kết quả đúng hẹn", d: "Anh/chị thấy hệ thống chạy trên dữ liệu của chính mình vào ngày đã hẹn, trước khi triển khai rộng." },
      { t: "Chi phí mỗi lượt giảm dần", d: "Theo dõi chi phí cho mỗi lượt việc hoàn thành, qua từng tháng." },
    ],
  },
  images: {
    manual: { alt: "Bàn làm việc của một doanh nghiệp nhỏ với danh sách đơn hàng in sẵn, bút dạ quang, hóa đơn và laptop mở bảng tính.", caption: "Thời gian trôi đi ở đâu: chép qua lại giữa file, tin nhắn và hệ thống." },
    reconciliation: { alt: "Góc đóng gói của một shop online: kệ thùng hàng, laptop và danh sách kiểm tra trên bìa kẹp.", caption: "Đối chiếu kiện hàng, đơn và tiền về bằng tay là việc thường được chọn đầu tiên." },
    session: { alt: "Hai người bên bàn họp xem sơ đồ quy trình vẽ tay cạnh laptop.", caption: "Vẽ lại quy trình trên giấy, trước khi đụng tới AI." },
    pairing: { alt: "Kỹ sư mở mã nguồn trên laptop, chỉ vào bảng tính trong khi đồng nghiệp vận hành cầm hóa đơn, tại một văn phòng đông người.", caption: "Kỹ sư ngồi ngay tại bàn nơi công việc diễn ra." },
  },
  savings: {
    label: "Tiết kiệm", title: "Xem một việc đáng giá bao nhiêu.", body: "Nhập số liệu của anh/chị. Chúng ta kiểm tra lại cùng nhau trước khi bắt tay làm.",
    cases: "Số lượt mỗi tháng", before: "Số phút mỗi lượt hiện nay", after: "Số phút mỗi lượt khi có AI", cost: "Chi phí nhân sự mỗi giờ (VND)", costHint: "Lương tháng ÷ số giờ làm trong tháng: khoảng 176 giờ nếu làm 5 ngày/tuần, 208 giờ nếu 6 ngày.",
    hours: "Giờ tiết kiệm mỗi tháng", money: "Chi phí tiết kiệm mỗi tháng", year: "mỗi năm", unit: "giờ", today: "Hiện nay", withAi: "Có AI", perCase: "phút/lượt",
    badge: "Minh họa",
    caveat: "Phép tính minh họa, không phải kết quả khách hàng hay cam kết. Chưa trừ chi phí AI, kiểm tra và vận hành; những khoản này chúng ta tính cùng nhau trong buổi trao đổi.",
  },
  offers: {
    label: "Cách bắt đầu", title: "Bắt đầu nhỏ. Chỉ mở rộng phần đã chứng minh.",
    items: [
      { t: "Đánh giá AI", time: "1–2 tuần", d: "Cùng đội ngũ của anh/chị vẽ lại một việc, đo thời gian, chi phí và lỗi hiện tại, rồi nói rõ AI có thể tiết kiệm được bao nhiêu.", get: "Báo cáo nên làm hay không, kèm số liệu" },
      { t: "Triển khai thử", time: "4 tuần", d: "Kỹ sư xây trên phần mềm anh/chị đang dùng và chạy trên trường hợp thật; việc rủi ro luôn có người duyệt.", get: "Kết quả trước và sau trên chính dữ liệu của anh/chị", steps: "Tuần 1 đo · 2 xây · 3 chạy · 4 quyết định" },
      { t: "Vận hành và mở rộng", time: "Hằng tháng", d: "Giữ hệ thống chính xác khi công việc thay đổi, rồi làm tiếp việc thứ hai, tận dụng những gì đã xây.", get: "Theo dõi, sửa lỗi và thêm việc mới trong một kế hoạch" },
    ],
    promise: "Nếu một bước không chứng minh được giá trị kinh doanh đủ lớn, chúng tôi nói thẳng và dừng.",
    note: "Mỗi bước có phạm vi và chi phí cố định, chốt bằng văn bản trước khi bắt đầu.",
  },
  trust: {
    label: "An toàn từ đầu", title: "Dữ liệu của anh/chị, quyền của anh/chị, không bị phụ thuộc.",
    items: [
      { t: "Quyền vừa đủ", d: "AI chỉ thấy dữ liệu mà việc đó cần." },
      { t: "Người duyệt", d: "Ngoại lệ và quyết định quan trọng vẫn do đội ngũ của anh/chị." },
      { t: "Kiểm thử trước khi dùng thật", d: "Thử AI trên trường hợp thật của anh/chị và cùng thống nhất ngưỡng chính xác trước khi đưa vào dùng." },
      { t: "Không bị phụ thuộc", d: "Giữ nguyên phần mềm đang dùng. Chọn mô hình AI theo từng việc, bàn giao quy trình, bộ kiểm thử và hướng dẫn như đã thỏa thuận bằng văn bản." },
    ],
  },
  faq: {
    label: "Câu hỏi thường gặp", title: "Những điều khách hỏi trước khi đặt lịch.",
    items: [
      { q: "FDE là gì?", a: "FDE (forward-deployed engineering) là mô hình kỹ sư đồng hành triển khai: kỹ sư Lumi làm việc ngay trong vận hành của doanh nghiệp, cạnh người đang làm một việc, đưa AI vào chính việc đó trên phần mềm đang dùng, rồi đo kết quả. Lumi cung cấp FDE cho doanh nghiệp tại Việt Nam và Đông Nam Á, từ TP. Hồ Chí Minh." },
      { q: "Doanh nghiệp có cần phòng IT riêng không?", a: "Không. Lumi dành cho doanh nghiệp đã hoạt động ổn định, chủ doanh nghiệp hoặc CEO có thể quyết định triển khai, đội ngũ đang dùng phần mềm hoặc dữ liệu số nhưng chưa có đội ngũ kỹ sư AI riêng. Chúng tôi phối hợp với người phụ trách quy trình, đội IT hoặc ERP hiện có và nhà cung cấp phần mềm nếu cần." },
      { q: "Buổi trao đổi đầu tiên tốn phí không?", a: "Không. Trong 30 phút, chúng ta cùng xem có nên làm bước tiếp theo cho doanh nghiệp của anh/chị hay không." },
      { q: "Sau buổi trao đổi, chi phí thế nào?", a: "Mỗi bước có phạm vi và giá cố định, báo bằng văn bản trước khi bắt đầu. Sau mỗi bước, anh/chị quyết định có làm tiếp hay không." },
      { q: "Có phải thay phần mềm đang dùng không?", a: "Không. Chúng tôi kết nối với thứ anh/chị đang dùng: email, bảng tính, chat, ERP hoặc CRM. Hệ thống nào không kết nối được, chúng tôi nói rõ ngay trong buổi trao đổi." },
      { q: "Dữ liệu của chúng tôi có an toàn không?", a: "AI chỉ thấy dữ liệu mà việc đó cần. Dữ liệu lưu ở đâu, dịch vụ AI nào được xử lý và ai có quyền truy cập đều ghi rõ trong thỏa thuận trước khi bắt đầu." },
      { q: "Nếu AI làm sai thì sao?", a: "Việc rủi ro luôn chuyển cho người duyệt, và độ chính xác được đo trên trường hợp thật của anh/chị trước và sau khi đưa vào dùng." },
      { q: "Đội ngũ của chúng tôi cần bỏ ra bao nhiêu thời gian?", a: "Chủ yếu là thời gian của người đang làm việc đó: cho chúng tôi xem ví dụ thật, rồi cùng xem lại kết quả." },
      { q: "Bao lâu thì thấy kết quả?", a: "Một đợt triển khai thử cho số liệu trước và sau trong khoảng bốn tuần. Nếu không thấy giá trị, chúng tôi dừng sớm." },
    ],
  },
  book: {
    label: "Đặt lịch", title: "Chọn một quy trình đang gây tổn thất cho doanh nghiệp.",
    body: "Trong 30 phút, chúng tôi cùng anh/chị xem AI có phù hợp không, nên đo kết quả kinh doanh nào và có thể thử nghiệm nhỏ ra sao.",
    prep: { t: "Chuẩn bị", items: ["Việc đó, kèm 5–10 ví dụ thật (đã ẩn dữ liệu nhạy cảm)", "Ước tính số lượt mỗi tháng và số phút mỗi lượt", "Phần mềm đang dùng"] },
    after: { t: "Sau buổi trao đổi", items: ["Câu trả lời ban đầu: việc này có phù hợp với AI không?", "Ước tính sơ bộ số giờ và chi phí liên quan", "Nếu phù hợp: bước tiếp theo và cách đo thành công"] },
    email: "Muốn trao đổi qua email? Viết cho",
    identity: "Cloudjet Solutions (Lumi) · Công ty tại Singapore 201708398E · Văn phòng TP.HCM: Tòa nhà F Central, 16A Lê Hồng Phong, Quận 10 · MST 0312033924",
  },
  updated: "Cập nhật",
  disclaimer: "Ví dụ, tiến độ và phép tính trên trang này đều là minh họa. Kết quả, giá và tích hợp được xác nhận theo từng dự án.",
};

export const fdeContent = { en, vi } as const;
export type FdeCopy = typeof en;
