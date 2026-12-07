// FDE (forward-deployed engineering) page copy, EN and VI as peers.
// The page sells one outcome: AI applied to a costly manual task, saving time
// and cost, measured before anyone scales it. Source: the "Lumi FDE / Kỹ thuật
// gắn với kết quả" customer deck (11.2026). Every example, timeline and
// number is an illustration and is labelled as one; nothing here is a
// customer result, price or SLA.

export type FdeLocale = "en" | "vi";

/** Last substantive content update (ISO date): shown on the page, in JSON-LD and the sitemap. */
export const fdeUpdated = "2026-12-01";

export const fdeRoutes = {
  page: { en: "/fde", vi: "/vi/fde" },
  clients: { en: "/fde/clients", vi: "/vi/fde/clients" },
} as const;

interface Pair { t: string; d: string }
interface Step { n: string; t: string; d: string }
interface Outcome { t: string; d: string; win: string }
interface Draft { title: string; rows: [string, string][]; weeks?: string[]; verdict: string }
interface Offer { t: string; time: string; d: string; get: string; draft: Draft }
interface Qa { q: string; a: string }
interface AgentStep { t: string; d: string; chips?: string[]; tool?: string; score?: number }

const en = {
  lang: "en" as FdeLocale,
  meta: {
    title: "Lumi FDE: Your AI engineering team in Vietnam",
    description: "Scattered data, manual reconciliation, month-end reports that arrive late? A free 30-minute consultation with a Lumi engineer to find where your operation loses time and money, with a free quote for a first pilot.",
  },
  nav: { playbook: "How we work", outcomes: "Outcomes", savings: "Savings", clients: "Clients", book: "Free consultation", label: "FDE page" },
  hero: {
    eyebrow: "Lumi FDE · AI applied to real work",
    trend: "For business owners and leadership teams in Vietnam",
    lines: ["The business grows. Operations slow down.", "Scattered data, manual reconciliation, reports that arrive at month end.", "A free 30-minute consultation to find the bottleneck."],
    body: "Before you add people or buy more software, find out which work costs you the most. A Lumi engineer reviews the process with you, estimates what it costs today and how to fix it, with a free quote for a first pilot.",
    primary: "Book a free consultation", secondary: "See how it works",
    note: "Free 30-minute consultation · free quote for your first pilot · no sales calls",
    sheetLabel: "What you get",
    gains: [
      { t: "More done per person", d: "AI takes the repeat steps. Your team handles the exceptions." },
      { t: "Better commercial outcomes", d: "Faster quotations, fewer errors and better control of cost and margin." },
      { t: "Results measured before rollout", d: "Before-and-after numbers on your own data, agreed with you before any rollout." },
    ] as Pair[],
    sheetFoot: "Start with one task. Scale only what pays.",
  },
  services: {
    label: "Common problems", title: "Does any of this sound familiar?",
    items: [
      { key: "erp", t: "Your numbers live in too many places", d: "Stock, sales and accounting each keep their own files. Knowing stock or receivables means asking several people, and the numbers rarely match." },
      { key: "ai_workflow", t: "Reconciliation and data entry eat hours every day", d: "Staff match orders, payments and invoices by hand. It is repetitive, error-prone, and more orders means more people." },
      { key: "ecommerce", t: "You sell online, but orders are hard to control", d: "Orders from the website, marketplaces and social channels land in different places. Items sell after stock runs out, deliveries slip, customers complain." },
      { key: "ai_software", t: "Your software doesn't fit the way you work", d: "You bought a system, yet the team still runs things in Excel alongside it, because it doesn't match the real process." },
    ] as { key: string; t: string; d: string }[],
    pick: "Discuss this problem",
  },
  segments: {
    label: "By industry", title: "Every industry has its own bottleneck.",
    items: [
      { t: "Manufacturing and distribution", d: "Orders, stock and receivables don't match between departments; closing the month takes days." },
      { t: "Retail and e-commerce", d: "Orders across channels, stock that drifts, after-sales care that depends on a few people." },
      { t: "Services and back office", d: "Quotes, files and documents done by hand; every recurring report takes a day to compile." },
      { t: "Startups and SMEs", d: "You want your own system but don't know what to build first, what it costs, or whether it is worth it." },
    ] as Pair[],
  },
  agent: {
    label: "AI drafting one quote", tag: "Illustration", caseLine: "RFQ-1042 · incoming email",
    steps: [
      { t: "Read", d: "A customer asks for 40 industrial pumps, needed within two weeks." },
      { t: "Extract", d: "Requirements pulled from the email", chips: ["Model P-200", "Qty 40", "Need by 15/12"] },
      { t: "Check", d: "Catalogue match · 52 in stock · supplier cost found", tool: "erp.find_item" },
      { t: "Decide", d: "97% sure the specification matches, above the 90% bar agreed with you", score: 97 },
      { t: "Draft", d: "Quote drafted with sources, waiting for your sales team to approve", tool: "quote.create_draft" },
      { t: "Log", d: "Every step saved for review" },
    ] as AgentStep[],
    done: "Draft ready in", seconds: "s", manual: "By hand: about 25 minutes",
    exception: { t: "RFQ-1043", d: "The discount takes margin below 15%. Sent to Lan to approve." },
    replay: "Replay", play: "Play the run",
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
    caveat: "These workflows are illustrations.",
  },
  playbook: {
    title: "How a Lumi engineer works inside your team.",
    body: "FDE means forward-deployed engineering: a Lumi engineer works beside the people who do the task, fits AI to how they really work, and stays until it runs.",
    principles: [
      { t: "Sit where the work happens", d: "An engineer works beside the people doing the task, in their software and on their real cases." },
      { t: "Start where it matters", d: "We start with a task your leadership cares about, so the change lasts." },
      { t: "Working version first, polish later", d: "A version that runs on your real cases within weeks. We only polish what proves its value." },
      { t: "Results on a set date", d: "You see it working on your own data on a date we agree, before any wider rollout." },
      { t: "Cost per case keeps falling", d: "We track what each finished case costs, month after month." },
    ] as Pair[],
  },
  handoff: {
    tag: "Illustration", title: "One quote, five hand-offs.",
    steps: [
      { t: "Email", d: "The request arrives as a PDF" },
      { t: "Excel", d: "Specs matched to the price list" },
      { t: "ERP", d: "Stock and cost checked" },
      { t: "Zalo", d: "Manager asked to approve the margin" },
      { t: "Email", d: "Quote retyped and sent" },
    ] as Pair[],
    manual: "Today: every hand-off is copy, check and chase.",
    ai: "With AI: a draft quote with its sources, waiting for one approval.",
  },
  savings: {
    title: "What one task is worth, in hours and VND.", body: "Enter your numbers. We check them together before any work starts.",
    cases: "Cases per month", before: "Minutes per case today", after: "Minutes per case with AI", cost: "Staff cost per hour (VND)", costHint: "Monthly salary ÷ working hours: about 176 for a 5-day week, 208 for 6 days.",
    hours: "Hours saved per month", money: "Cost saved per month", year: "a year", unit: "hours", today: "Today", withAi: "With AI", perCase: "min per case",
    badge: "Illustration",
    caveat: "It leaves out the cost of AI, review and running the system; we add those on the call.",
  },
  offers: {
    title: "Three ways to start, each with a stop point.", tag: "Example",
    items: [
      { t: "AI assessment", time: "1–2 weeks", d: "We map one task with your team, measure today's time, cost and errors, and tell you what AI can realistically save.", get: "A go or no-go report, with the numbers",
        draft: { title: "Assessment · quotes from email", rows: [["Quotes per month", "320"], ["Minutes per quote today", "25"], ["Errors in 50 past quotes", "6"], ["Minutes per quote with AI, estimated", "6"]], verdict: "Go: a four-week sprint on quotes" } },
      { t: "Deployment sprint", time: "4 weeks", d: "An engineer builds it on the software you already use and runs it on real cases, with a person approving anything risky.", get: "Before-and-after results on your own data",
        draft: { title: "Sprint · weeks 1–4", weeks: ["Measure", "Build", "Run", "Decide"], rows: [["Before", "25 min per quote"], ["After", "6 min per quote"], ["Real quotes run", "120, each approved by a person"]], verdict: "Decision: go live, discounts still approved by a person" } },
      { t: "Run and scale", time: "Monthly", d: "We keep it accurate as your work changes, then take on the next task, reusing what we have built.", get: "Monitoring, fixes and new tasks on one plan",
        draft: { title: "Month 3 · review", rows: [["Quotes handled", "340"], ["Correct", "97%"], ["Sent to a person", "3%"]], verdict: "Next: request intake, reusing the email connection" } },
    ] as Offer[],
    promise: "If a step does not demonstrate enough business value, we say so and stop.",
    note: "Each step has a fixed scope and price, agreed in writing before work starts.",
  },
  trust: {
    title: "Your data, your control, no lock-in.",
    items: [
      { t: "Least access", d: "AI sees only the data the task needs." },
      { t: "People approve", d: "Exceptions and important decisions stay with your team." },
      { t: "Tested before it goes live", d: "We test AI on your real cases and agree the accuracy bar with you before launch." },
      { t: "No lock-in", d: "Your software stays. We pick the AI model per task, and hand over the workflow, tests and guide as agreed in writing." },
    ] as Pair[],
  },
  faq: {
    title: "Questions before you book a call.",
    items: [
      { q: "What is FDE (forward-deployed engineering)?", a: "A Lumi engineer works inside your operations, beside the people who do a task, and builds AI into that task on the software you already use, then measures the result. Lumi offers FDE to established businesses in Vietnam, from Ho Chi Minh City." },
      { q: "Do we need our own IT team?", a: "No. If you already have IT or ERP staff, we work alongside them. Lumi is a fit for established businesses that need an engineering partner to deploy and operate an AI workflow on their existing systems. We agree the scope with your decision-maker and process owner." },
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
    title: "Before the free 30-minute consultation.",
    body: "In 30 minutes we look at where to start, how to measure the result, and what your first pilot would cost. The consultation and the pilot quote are free.",
    prep: { t: "Bring", items: ["The task, with 5–10 real examples (sensitive data removed)", "Rough cases per month and minutes per case", "The software involved"] },
    after: { t: "You leave with", items: ["A first answer: is this task a good fit for AI?", "A rough range of the hours and cost at stake", "A free quote for the first pilot, and how success will be measured"] },
    cta: "Go to the consultation form",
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
    description: "Số liệu rời rạc, đối soát thủ công, báo cáo cuối tháng mới có? Tư vấn miễn phí 30 phút với kỹ sư Lumi để tìm ra điểm nghẽn đang làm doanh nghiệp tốn thời gian và chi phí, kèm báo giá pilot đầu tiên miễn phí.",
  },
  nav: { playbook: "Cách chúng tôi làm", outcomes: "Hiệu quả", savings: "Tiết kiệm", clients: "Khách hàng", book: "Tư vấn miễn phí", label: "Trang FDE" },
  hero: {
    eyebrow: "Lumi FDE · Đưa AI vào việc thật",
    trend: "Dành cho chủ doanh nghiệp và ban điều hành",
    lines: ["Doanh nghiệp lớn dần, vận hành chậm lại.", "Số liệu rời rạc, đối soát thủ công, báo cáo cuối tháng mới có.", "Tư vấn miễn phí 30 phút để tìm ra điểm nghẽn."],
    body: "Trước khi tuyển thêm người hay mua thêm phần mềm, hãy xác định đúng việc nào đang tốn chi phí nhất. Kỹ sư Lumi cùng anh/chị rà soát quy trình, ước tính chi phí đang mất và cách xử lý, kèm báo giá pilot đầu tiên miễn phí.",
    primary: "Đặt lịch tư vấn miễn phí", secondary: "Xem cách triển khai",
    note: "Tư vấn miễn phí 30 phút · báo giá pilot đầu tiên miễn phí · không gọi chào bán",
    sheetLabel: "Anh/chị nhận được",
    gains: [
      { t: "Mỗi người làm được nhiều hơn", d: "AI lo các bước lặp lại. Đội ngũ của anh/chị xử lý ngoại lệ." },
      { t: "Hiệu quả kinh doanh tốt hơn", d: "Báo giá nhanh hơn, ít sai sót và kiểm soát tốt hơn chi phí, biên lợi nhuận." },
      { t: "Đo kết quả trước khi mở rộng", d: "Số liệu trước và sau trên dữ liệu của anh/chị, thống nhất trước khi triển khai rộng." },
    ],
    sheetFoot: "Bắt đầu từ một việc. Chỉ mở rộng khi đã thấy hiệu quả.",
  },
  services: {
    label: "Những vấn đề thường gặp", title: "Anh/chị có đang gặp những điều này?",
    items: [
      { key: "erp", t: "Số liệu nằm rải rác ở nhiều nơi", d: "Kho, bán hàng, kế toán mỗi bên một file. Muốn biết tồn kho hay công nợ phải hỏi nhiều người, và con số thường không khớp." },
      { key: "ai_workflow", t: "Đối soát, nhập liệu ngốn hàng giờ mỗi ngày", d: "Nhân viên đối chiếu đơn hàng, tiền về, hóa đơn bằng tay. Việc lặp lại, dễ sai, và càng nhiều đơn càng phải thêm người." },
      { key: "ecommerce", t: "Bán online nhưng đơn hàng khó kiểm soát", d: "Đơn từ website, sàn và mạng xã hội về mỗi nơi một kiểu. Hết hàng vẫn nhận đơn, giao trễ, khách phàn nàn." },
      { key: "ai_software", t: "Phần mềm hiện tại không theo kịp cách làm", d: "Đã mua phần mềm nhưng đội ngũ vẫn làm song song trên Excel, vì hệ thống không khớp quy trình thật." },
    ],
    pick: "Tư vấn vấn đề này",
  },
  segments: {
    label: "Theo ngành", title: "Mỗi ngành có một điểm nghẽn riêng.",
    items: [
      { t: "Sản xuất, phân phối", d: "Đơn hàng, tồn kho, công nợ không khớp giữa các bộ phận; chốt số cuối tháng mất nhiều ngày." },
      { t: "Bán lẻ, thương mại điện tử", d: "Đơn đa kênh, tồn kho lệch, chăm sóc khách sau bán phụ thuộc vào vài nhân viên." },
      { t: "Dịch vụ, văn phòng", d: "Báo giá, hồ sơ, chứng từ làm tay; mỗi báo cáo định kỳ tốn cả ngày tổng hợp." },
      { t: "Startup, SME", d: "Muốn có hệ thống riêng nhưng chưa rõ nên làm gì trước, tốn bao nhiêu và có đáng không." },
    ],
  },
  agent: {
    label: "AI lập một báo giá nháp", tag: "Minh họa", caseLine: "RFQ-1042 · email đến",
    steps: [
      { t: "Đọc", d: "Khách hỏi giá 40 máy bơm công nghiệp, cần giao trong hai tuần." },
      { t: "Trích xuất", d: "Yêu cầu lấy từ email", chips: ["Mẫu P-200", "SL 40", "Cần trước 15/12"] },
      { t: "Kiểm tra", d: "Khớp danh mục · còn 52 · có giá vốn nhà cung cấp", tool: "erp.find_item" },
      { t: "Quyết định", d: "Chắc chắn 97% khớp thông số, cao hơn mức 90% đã thống nhất với anh/chị", score: 97 },
      { t: "Lập nháp", d: "Báo giá nháp kèm nguồn dữ liệu, chờ đội bán hàng duyệt", tool: "quote.create_draft" },
      { t: "Ghi nhận", d: "Mọi bước được lưu để kiểm tra lại" },
    ],
    done: "Báo giá nháp xong trong", seconds: "giây", manual: "Làm tay: khoảng 25 phút",
    exception: { t: "RFQ-1043", d: "Chiết khấu làm biên lợi nhuận dưới 15%. Đã chuyển chị Lan duyệt." },
    replay: "Xem lại", play: "Xem AI chạy",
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
    caveat: "Các quy trình trên là minh họa.",
  },
  playbook: {
    title: "Cách kỹ sư Lumi làm việc cùng đội ngũ của anh/chị.",
    body: "FDE (forward-deployed engineering): kỹ sư Lumi làm việc cùng chính những người đang làm việc đó, điều chỉnh AI theo đúng cách đội ngũ làm, và ở lại tới khi hệ thống chạy ổn.",
    principles: [
      { t: "Làm ngay tại nơi công việc diễn ra", d: "Kỹ sư làm cạnh người đang làm việc đó, trên phần mềm và trường hợp thật của họ." },
      { t: "Bắt đầu từ việc quan trọng", d: "Chọn việc mà lãnh đạo doanh nghiệp quan tâm, để thay đổi được duy trì." },
      { t: "Chạy được trước, hoàn thiện sau", d: "Bản chạy được trên trường hợp thật của anh/chị trong vài tuần. Chỉ hoàn thiện phần đã chứng minh giá trị." },
      { t: "Trình bày kết quả đúng hẹn", d: "Anh/chị thấy hệ thống chạy trên dữ liệu của chính mình vào ngày đã hẹn, trước khi triển khai rộng." },
      { t: "Chi phí mỗi lượt giảm dần", d: "Theo dõi chi phí cho mỗi lượt việc hoàn thành, qua từng tháng." },
    ],
  },
  handoff: {
    tag: "Minh họa", title: "Một báo giá, năm lần chuyển tay.",
    steps: [
      { t: "Email", d: "Yêu cầu báo giá đến dạng PDF" },
      { t: "Excel", d: "Đối chiếu thông số với bảng giá" },
      { t: "ERP", d: "Kiểm tra tồn kho và giá vốn" },
      { t: "Zalo", d: "Xin quản lý duyệt biên lợi nhuận" },
      { t: "Email", d: "Gõ lại báo giá rồi gửi" },
    ],
    manual: "Hiện nay: mỗi lần chuyển tay là một lần chép, soát và nhắc.",
    ai: "Có AI: báo giá nháp kèm nguồn dữ liệu, chỉ chờ một lần duyệt.",
  },
  savings: {
    title: "Một việc đáng giá bao nhiêu giờ và bao nhiêu tiền.", body: "Nhập số liệu của anh/chị. Chúng ta kiểm tra lại cùng nhau trước khi bắt tay làm.",
    cases: "Số lượt mỗi tháng", before: "Số phút mỗi lượt hiện nay", after: "Số phút mỗi lượt khi có AI", cost: "Chi phí nhân sự mỗi giờ (VND)", costHint: "Lương tháng ÷ số giờ làm trong tháng: khoảng 176 giờ nếu làm 5 ngày/tuần, 208 giờ nếu 6 ngày.",
    hours: "Giờ tiết kiệm mỗi tháng", money: "Chi phí tiết kiệm mỗi tháng", year: "mỗi năm", unit: "giờ", today: "Hiện nay", withAi: "Có AI", perCase: "phút/lượt",
    badge: "Minh họa",
    caveat: "Chưa trừ chi phí AI, kiểm tra và vận hành; những khoản này chúng ta tính cùng nhau trong buổi trao đổi.",
  },
  offers: {
    title: "Ba bước bắt đầu, bước nào cũng có điểm dừng.", tag: "Ví dụ",
    items: [
      { t: "Đánh giá AI", time: "1–2 tuần", d: "Cùng đội ngũ của anh/chị vẽ lại một việc, đo thời gian, chi phí và lỗi hiện tại, rồi nói rõ AI có thể tiết kiệm được bao nhiêu.", get: "Báo cáo nên làm hay không, kèm số liệu",
        draft: { title: "Đánh giá · báo giá từ email", rows: [["Báo giá mỗi tháng", "320"], ["Số phút mỗi báo giá hiện nay", "25"], ["Lỗi trong 50 báo giá cũ", "6"], ["Số phút khi có AI, ước tính", "6"]], verdict: "Nên làm: triển khai thử bốn tuần cho báo giá" } },
      { t: "Triển khai thử", time: "4 tuần", d: "Kỹ sư xây trên phần mềm anh/chị đang dùng và chạy trên trường hợp thật; việc rủi ro luôn có người duyệt.", get: "Kết quả trước và sau trên chính dữ liệu của anh/chị",
        draft: { title: "Triển khai thử · tuần 1–4", weeks: ["Đo", "Xây", "Chạy", "Quyết định"], rows: [["Trước", "25 phút/báo giá"], ["Sau", "6 phút/báo giá"], ["Báo giá thật đã chạy", "120, mỗi báo giá đều có người duyệt"]], verdict: "Quyết định: đưa vào dùng, chiết khấu vẫn do người duyệt" } },
      { t: "Vận hành và mở rộng", time: "Hằng tháng", d: "Giữ hệ thống chính xác khi công việc thay đổi, rồi làm tiếp việc thứ hai, tận dụng những gì đã xây.", get: "Theo dõi, sửa lỗi và thêm việc mới trong một kế hoạch",
        draft: { title: "Tháng thứ 3 · rà soát", rows: [["Báo giá đã xử lý", "340"], ["Đúng", "97%"], ["Chuyển người duyệt", "3%"]], verdict: "Tiếp theo: tiếp nhận yêu cầu, dùng lại kết nối email đã có" } },
    ],
    promise: "Nếu một bước không chứng minh được giá trị kinh doanh đủ lớn, chúng tôi nói thẳng và dừng.",
    note: "Mỗi bước có phạm vi và chi phí cố định, chốt bằng văn bản trước khi bắt đầu.",
  },
  trust: {
    title: "Dữ liệu của anh/chị, quyền của anh/chị, không bị phụ thuộc.",
    items: [
      { t: "Quyền vừa đủ", d: "AI chỉ thấy dữ liệu mà việc đó cần." },
      { t: "Người duyệt", d: "Ngoại lệ và quyết định quan trọng vẫn do đội ngũ của anh/chị." },
      { t: "Kiểm thử trước khi dùng thật", d: "Thử AI trên trường hợp thật của anh/chị và cùng thống nhất ngưỡng chính xác trước khi đưa vào dùng." },
      { t: "Không bị phụ thuộc", d: "Giữ nguyên phần mềm đang dùng. Chọn mô hình AI theo từng việc, bàn giao quy trình, bộ kiểm thử và hướng dẫn như đã thỏa thuận bằng văn bản." },
    ],
  },
  faq: {
    title: "Câu hỏi trước khi đặt lịch.",
    items: [
      { q: "FDE là gì?", a: "FDE (forward-deployed engineering) là mô hình kỹ sư đồng hành triển khai: kỹ sư Lumi làm việc ngay trong vận hành của doanh nghiệp, cạnh người đang làm một việc, đưa AI vào chính việc đó trên phần mềm đang dùng, rồi đo kết quả. Lumi cung cấp FDE cho doanh nghiệp đang vận hành tại Việt Nam, từ TP. Hồ Chí Minh." },
      { q: "Doanh nghiệp có cần phòng IT riêng không?", a: "Không cần. Nếu doanh nghiệp đã có đội IT hoặc ERP, Lumi sẽ phối hợp với đội ngũ đó. Chúng tôi phù hợp với doanh nghiệp đang hoạt động ổn định, cần đối tác kỹ thuật để triển khai và vận hành AI trên hệ thống hiện có. Phạm vi được thống nhất với người quyết định và người phụ trách quy trình." },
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
    title: "Chuẩn bị cho buổi tư vấn miễn phí 30 phút.",
    body: "Trong 30 phút, chúng tôi cùng anh/chị xem nên bắt đầu từ việc gì, đo kết quả thế nào và pilot đầu tiên tốn bao nhiêu. Buổi tư vấn và báo giá pilot đều miễn phí.",
    prep: { t: "Chuẩn bị", items: ["Việc đó, kèm 5–10 ví dụ thật (đã ẩn dữ liệu nhạy cảm)", "Ước tính số lượt mỗi tháng và số phút mỗi lượt", "Phần mềm đang dùng"] },
    after: { t: "Sau buổi trao đổi", items: ["Câu trả lời ban đầu: việc này có phù hợp với AI không?", "Ước tính sơ bộ số giờ và chi phí liên quan", "Báo giá pilot đầu tiên miễn phí, kèm cách đo thành công"] },
    cta: "Lên form tư vấn",
    email: "Muốn trao đổi qua email? Viết cho",
    identity: "Cloudjet Solutions (Lumi) · Công ty tại Singapore 201708398E · Văn phòng TP.HCM: Tòa nhà F Central, 16A Lê Hồng Phong, Quận 10 · MST 0312033924",
  },
  updated: "Cập nhật",
  disclaimer: "Ví dụ, tiến độ và phép tính trên trang này đều là minh họa. Kết quả, giá và tích hợp được xác nhận theo từng dự án.",
};

export const fdeContent = { en, vi } as const;
export type FdeCopy = typeof en;
