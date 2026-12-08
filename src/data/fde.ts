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
interface Outcome { key: string; t: string; d: string; win: string }
interface Draft { title: string; rows: [string, string][]; weeks?: string[]; verdict: string }
interface Offer { t: string; time: string; d: string; get: string; draft: Draft }
interface Qa { q: string; a: string }
interface AgentStep { t: string; d: string; chips?: string[]; tool?: string; score?: number }

const en = {
  lang: "en" as FdeLocale,
  meta: {
    title: "Lumi FDE: Your AI engineering team in Vietnam",
    description: "AI deployment for established Vietnamese businesses. Lumi engineers work with your team to put AI into one costly, repetitive task (quotes, email orders, reconciliation, recurring reports) on the software you already use, and measure the result.",
  },
  nav: { playbook: "How we work", outcomes: "Outcomes", savings: "Savings", clients: "Clients", book: "Free consultation", label: "FDE page" },
  hero: {
    eyebrow: "Lumi FDE · Engineers who deploy AI in your business",
    trend: "For trading, distribution, e-commerce and B2B manufacturing businesses in Vietnam",
    lines: ["Your AI engineering team.", "Without hiring one.", "Start with the task you know is costing you."],
    body: "Quotes, orders from email, reconciliation, recurring reports: pick one repetitive task that costs you time and money. A Lumi engineer works beside the people who do it and puts AI into it on the software you already use, with no system to replace and no new tool to learn. We measure the result, then extend to the next task.",
    primary: "Book a free 30-minute consultation", secondary: "See how it works",
    note: "Free 30-minute consultation · free quote for your first pilot · not a sales pitch",
    sheetLabel: "What you get",
    gains: [
      { t: "More done per person", d: "AI takes the repeat steps. Your team handles the exceptions." },
      { t: "Faster quotes, fewer errors", d: "Tighter control of cost and margin on every quote." },
      { t: "Results measured before rollout", d: "Before-and-after numbers on your own data, agreed with you first." },
    ] as Pair[],
    sheetFoot: "Start with one task. Extend to more tasks and branches once it pays.",
  },
  segments: {
    label: "Where we focus", title: "Businesses where the same work repeats every day.",
    items: [
      { t: "Industrial and technical distribution", d: "Requests for quotation, product matching, supplier price comparison, order and receivables reconciliation." },
      { t: "Trading and import companies", d: "Supplier orders, customer quotes, receivables and stock across warehouses." },
      { t: "E-commerce", d: "Orders from the website, marketplaces and social channels, COD and marketplace payout reconciliation, stock across channels." },
      { t: "B2B manufacturing, packaging, printing", d: "Costing, quotes by specification, material purchasing, order tracking." },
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
    body: "We focus on established trading, distribution, e-commerce and manufacturing businesses with existing digital records. Choose a repeatable workflow that affects revenue, margin, speed or cost.",
    items: [
      { key: "quote", t: "Quotation and product matching", d: "Turn customer requirements into a draft quote, check specifications, stock and margin against approved records, then send to your team for approval.", win: "Faster quotes, better margin control" },
      { key: "intake", t: "Request intake", d: "AI reads emails and forms, checks them and enters them into your ERP or CRM.", win: "Faster replies, no retyping" },
      { key: "report", t: "Recurring reports", d: "AI builds the weekly report from several spreadsheets, so nobody copies and pastes.", win: "On time, fewer errors" },
      { key: "followup", t: "Chasing exceptions", d: "AI chases open items until someone closes them and logs every reminder.", win: "Every open item has an owner and a record" },
    ] as Outcome[],
    caveat: "These workflows are illustrations.",
    pick: "Ask about this task",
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
    caveat: "It leaves out the cost of AI, review and running the system; we add those in the consultation.",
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
    title: "Your data and your systems stay under your control.",
    items: [
      { t: "Least access", d: "AI sees only the data the task needs." },
      { t: "People approve", d: "Exceptions and important decisions stay with your team." },
      { t: "Tested before it goes live", d: "We test AI on your real cases and agree the accuracy bar with you before launch." },
      { t: "No lock-in", d: "Your software stays. We pick the AI model per task, and hand over the workflow, tests and guide as agreed in writing." },
    ] as Pair[],
  },
  faq: {
    title: "Questions before you book.",
    items: [
      { q: "What is FDE (forward-deployed engineering)?", a: "A Lumi engineer works inside your operations, beside the people who do a task, and builds AI into that task on the software you already use, then measures the result. Lumi offers FDE to established businesses in Vietnam, from Ho Chi Minh City." },
      { q: "Do we need our own IT team?", a: "No. If you already have IT or ERP staff, we work alongside them. Lumi is a fit for established businesses that need an engineering partner to deploy and operate an AI workflow on their existing systems. We agree the scope with your decision-maker and process owner." },
      { q: "What does the 30-minute consultation cost?", a: "Nothing. It is for businesses that already know which task they want AI to take on. In 30 minutes we check whether that task fits AI, which result to measure and what the next step is." },
      { q: "What does it cost after the consultation?", a: "Each step has a fixed scope and price, quoted in writing before work starts. After each step you decide whether to continue." },
      { q: "Do we have to replace our software?", a: "No. We connect what you already use: email, spreadsheets, chat, your ERP or CRM. Your team learns no new tool. If a system can't be connected, we tell you in the consultation." },
      { q: "Is our data safe?", a: "AI sees only the data the task needs. Where data is stored, which AI services may process it and who has access are written into the agreement before we start." },
      { q: "What if the AI gets something wrong?", a: "Anything risky goes to a person for approval, and we measure accuracy on your real cases before and after launch." },
      { q: "How much of our team's time does it take?", a: "Mostly time from the person who does the task today: showing us real examples, then reviewing results with us." },
      { q: "How soon will we see results?", a: "A sprint shows before-and-after numbers in about four weeks. If the value isn't there, we stop early." },
    ] as Qa[],
  },
  book: {
    title: "Know which task is costing you? Get a free 30-minute consultation.",
    body: "Bring one specific task. In 30 minutes a Lumi engineer checks with you whether AI can handle it, which result to measure and what a first pilot would include. The consultation and the pilot quote are free.",
    prep: { t: "Bring", items: ["The task, with 5–10 real examples (sensitive data removed)", "Rough cases per month and minutes per case", "The software involved"] },
    after: { t: "You leave with", items: ["A first answer: is this task a good fit for AI?", "A rough range of the hours and cost at stake", "A free quote for the first pilot, and how success will be measured"] },
    cta: "Book a free 30-minute consultation",
    email: "Prefer email? Write to",
    identity: "Cloudjet Solutions (Lumi) · Singapore company 201708398E · Ho Chi Minh City office: F Central, 16A Lê Hồng Phong, District 10 · Tax ID 0312033924",
  },
  updated: "Updated",
  disclaimer: "Examples, timelines and calculations on this page are illustrations. Results, prices and integrations are confirmed per project.",
};

const vi: typeof en = {
  lang: "vi",
  meta: {
    title: "Lumi FDE | Đội ngũ kỹ sư AI cho doanh nghiệp Việt Nam",
    description: "Kỹ sư Lumi triển khai AI vào một việc lặp lại mà doanh nghiệp đã biết đang tốn kém (báo giá, nhập đơn từ email, đối soát, báo cáo định kỳ), ngay trên phần mềm đang dùng, và đo kết quả. Tư vấn miễn phí 30 phút.",
  },
  nav: { playbook: "Cách chúng tôi làm", outcomes: "Hiệu quả", savings: "Tiết kiệm", clients: "Khách hàng", book: "Tư vấn miễn phí", label: "Trang FDE" },
  hero: {
    eyebrow: "Lumi FDE · Kỹ sư triển khai AI tại doanh nghiệp",
    trend: "Dành cho doanh nghiệp thương mại, phân phối, thương mại điện tử và sản xuất",
    lines: ["Đội ngũ kỹ sư AI của doanh nghiệp.", "Không cần tự tuyển cả đội.", "Bắt đầu từ việc doanh nghiệp biết đang tốn kém."],
    body: "Báo giá, nhập đơn từ email, đối soát, báo cáo định kỳ: doanh nghiệp chọn một việc lặp lại đang tốn thời gian và chi phí. Kỹ sư Lumi làm cùng người trực tiếp làm việc đó, đưa AI vào ngay trên phần mềm đang dùng, không thay hệ thống, không thêm công cụ phải học. Đo kết quả, rồi mở rộng sang việc tiếp theo.",
    primary: "Tư vấn miễn phí 30 phút", secondary: "Xem cách triển khai",
    note: "Tư vấn miễn phí 30 phút · báo giá pilot đầu tiên miễn phí · không phải buổi chào bán",
    sheetLabel: "Doanh nghiệp nhận được",
    gains: [
      { t: "Mỗi người làm được nhiều hơn", d: "AI lo các bước lặp lại. Nhân sự chỉ xử lý ngoại lệ." },
      { t: "Báo giá nhanh hơn, ít sai hơn", d: "Kiểm soát chặt chi phí và biên lợi nhuận trên từng báo giá." },
      { t: "Đo kết quả trước khi mở rộng", d: "Số liệu trước và sau trên dữ liệu của doanh nghiệp, thống nhất cách đo từ đầu." },
    ],
    sheetFoot: "Bắt đầu từ một việc. Mở rộng sang việc khác, chi nhánh khác khi đã thấy hiệu quả.",
  },
  segments: {
    label: "Ngành chúng tôi tập trung", title: "Doanh nghiệp có việc lặp lại mỗi ngày.",
    items: [
      { t: "Phân phối thiết bị, vật tư kỹ thuật", d: "Yêu cầu báo giá (RFQ), khớp mã sản phẩm, so giá nhà cung cấp, đối soát đơn hàng và công nợ." },
      { t: "Công ty thương mại, nhập khẩu", d: "Đặt hàng nhà cung cấp, báo giá cho khách, công nợ, tồn kho nhiều kho." },
      { t: "Thương mại điện tử", d: "Đơn từ website, sàn và mạng xã hội, đối soát tiền COD và tiền sàn, tồn kho giữa các kênh." },
      { t: "Sản xuất B2B, bao bì, in ấn", d: "Tính giá thành, báo giá theo quy cách, mua vật tư, theo dõi tiến độ đơn hàng." },
    ],
  },
  agent: {
    label: "AI lập một báo giá nháp", tag: "Minh họa", caseLine: "RFQ-1042 · email đến",
    steps: [
      { t: "Đọc", d: "Khách hỏi giá 40 máy bơm công nghiệp, cần giao trong hai tuần." },
      { t: "Trích xuất", d: "Yêu cầu lấy từ email", chips: ["Mẫu P-200", "SL 40", "Cần trước 15/12"] },
      { t: "Kiểm tra", d: "Khớp danh mục · còn 52 · có giá vốn nhà cung cấp", tool: "erp.find_item" },
      { t: "Quyết định", d: "Chắc chắn 97% khớp thông số, cao hơn mức 90% đã thống nhất với doanh nghiệp", score: 97 },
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
    body: "Chúng tôi ưu tiên doanh nghiệp thương mại, phân phối, thương mại điện tử và sản xuất đã có dữ liệu số. Chọn một quy trình lặp lại ảnh hưởng đến doanh thu, biên lợi nhuận, tốc độ hoặc chi phí.",
    items: [
      { key: "quote", t: "Báo giá và chọn sản phẩm", d: "Từ yêu cầu của khách, lập báo giá nháp, kiểm tra thông số, tồn kho và biên lợi nhuận theo dữ liệu được phép dùng, rồi chuyển đội ngũ duyệt.", win: "Báo giá nhanh, kiểm soát biên lợi nhuận" },
      { key: "intake", t: "Tiếp nhận yêu cầu", d: "AI đọc email, biểu mẫu, kiểm tra rồi nhập vào ERP hoặc CRM.", win: "Phản hồi nhanh, không nhập lại" },
      { key: "report", t: "Báo cáo định kỳ", d: "AI tổng hợp báo cáo tuần từ nhiều file, không ai phải chép dán.", win: "Đúng hạn, ít sai sót" },
      { key: "followup", t: "Theo dõi ngoại lệ", d: "AI nhắc việc còn treo tới khi có người đóng và ghi lại từng lần nhắc.", win: "Việc còn treo nào cũng có người phụ trách và lịch sử theo dõi" },
    ],
    caveat: "Các quy trình trên là minh họa.",
    pick: "Hỏi về việc này",
  },
  playbook: {
    title: "Cách kỹ sư Lumi làm việc cùng đội ngũ doanh nghiệp.",
    body: "FDE (forward-deployed engineering): kỹ sư Lumi làm việc cùng chính những người đang làm việc đó, điều chỉnh AI theo đúng cách đội ngũ làm, và ở lại tới khi hệ thống chạy ổn.",
    principles: [
      { t: "Làm ngay tại nơi công việc diễn ra", d: "Kỹ sư làm cạnh người đang làm việc đó, trên phần mềm và trường hợp thật của họ." },
      { t: "Bắt đầu từ việc quan trọng", d: "Chọn việc mà lãnh đạo doanh nghiệp quan tâm, để thay đổi được duy trì." },
      { t: "Chạy được trước, hoàn thiện sau", d: "Bản chạy được trên trường hợp thật của doanh nghiệp trong vài tuần. Chỉ hoàn thiện phần đã chứng minh giá trị." },
      { t: "Trình bày kết quả đúng hẹn", d: "Lãnh đạo thấy hệ thống chạy trên dữ liệu của chính doanh nghiệp vào ngày đã hẹn, trước khi triển khai rộng." },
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
    title: "Một việc đáng giá bao nhiêu giờ và bao nhiêu tiền.", body: "Nhập số liệu của doanh nghiệp. Hai bên kiểm tra lại trong buổi tư vấn trước khi bắt tay làm.",
    cases: "Số lượt mỗi tháng", before: "Số phút mỗi lượt hiện nay", after: "Số phút mỗi lượt khi có AI", cost: "Chi phí nhân sự mỗi giờ (VND)", costHint: "Lương tháng ÷ số giờ làm trong tháng: khoảng 176 giờ nếu làm 5 ngày/tuần, 208 giờ nếu 6 ngày.",
    hours: "Giờ tiết kiệm mỗi tháng", money: "Chi phí tiết kiệm mỗi tháng", year: "mỗi năm", unit: "giờ", today: "Hiện nay", withAi: "Có AI", perCase: "phút/lượt",
    badge: "Minh họa",
    caveat: "Chưa trừ chi phí AI, kiểm tra và vận hành; những khoản này được tính trong buổi tư vấn.",
  },
  offers: {
    title: "Ba bước bắt đầu, bước nào cũng có điểm dừng.", tag: "Ví dụ",
    items: [
      { t: "Đánh giá AI", time: "1–2 tuần", d: "Cùng đội ngũ doanh nghiệp vẽ lại một việc, đo thời gian, chi phí và lỗi hiện tại, rồi nói rõ AI có thể tiết kiệm được bao nhiêu.", get: "Báo cáo nên làm hay không, kèm số liệu",
        draft: { title: "Đánh giá · báo giá từ email", rows: [["Báo giá mỗi tháng", "320"], ["Số phút mỗi báo giá hiện nay", "25"], ["Lỗi trong 50 báo giá cũ", "6"], ["Số phút khi có AI, ước tính", "6"]], verdict: "Nên làm: triển khai thử bốn tuần cho báo giá" } },
      { t: "Triển khai thử", time: "4 tuần", d: "Kỹ sư xây trên phần mềm doanh nghiệp đang dùng và chạy trên trường hợp thật; việc rủi ro luôn có người duyệt.", get: "Kết quả trước và sau trên chính dữ liệu của doanh nghiệp",
        draft: { title: "Triển khai thử · tuần 1–4", weeks: ["Đo", "Xây", "Chạy", "Quyết định"], rows: [["Trước", "25 phút/báo giá"], ["Sau", "6 phút/báo giá"], ["Báo giá thật đã chạy", "120, mỗi báo giá đều có người duyệt"]], verdict: "Quyết định: đưa vào dùng, chiết khấu vẫn do người duyệt" } },
      { t: "Vận hành và mở rộng", time: "Hằng tháng", d: "Giữ hệ thống chính xác khi công việc thay đổi, rồi mở rộng sang việc thứ hai hoặc chi nhánh khác, dùng lại kết nối đã xây.", get: "Theo dõi, sửa lỗi và thêm việc mới trong một kế hoạch",
        draft: { title: "Tháng thứ 3 · rà soát", rows: [["Báo giá đã xử lý", "340"], ["Đúng", "97%"], ["Chuyển người duyệt", "3%"]], verdict: "Tiếp theo: tiếp nhận yêu cầu, dùng lại kết nối email đã có" } },
    ],
    promise: "Nếu một bước không chứng minh được giá trị kinh doanh đủ lớn, chúng tôi nói thẳng và dừng.",
    note: "Mỗi bước có phạm vi và chi phí cố định, chốt bằng văn bản trước khi bắt đầu.",
  },
  trust: {
    title: "Dữ liệu và hệ thống vẫn do doanh nghiệp kiểm soát.",
    items: [
      { t: "Quyền vừa đủ", d: "AI chỉ thấy dữ liệu mà việc đó cần." },
      { t: "Người duyệt", d: "Ngoại lệ và quyết định quan trọng vẫn do nhân sự của doanh nghiệp." },
      { t: "Kiểm thử trước khi dùng thật", d: "Thử AI trên trường hợp thật của doanh nghiệp và cùng thống nhất ngưỡng chính xác trước khi đưa vào dùng." },
      { t: "Không bị phụ thuộc", d: "Giữ nguyên phần mềm đang dùng. Chọn mô hình AI theo từng việc, bàn giao quy trình, bộ kiểm thử và hướng dẫn như đã thỏa thuận bằng văn bản." },
    ],
  },
  faq: {
    title: "Câu hỏi trước khi đặt lịch.",
    items: [
      { q: "FDE là gì?", a: "FDE (forward-deployed engineering) là mô hình kỹ sư đồng hành triển khai: kỹ sư Lumi làm việc ngay trong vận hành của doanh nghiệp, cạnh người đang làm một việc, đưa AI vào chính việc đó trên phần mềm đang dùng, rồi đo kết quả. Lumi cung cấp FDE cho doanh nghiệp đang vận hành tại Việt Nam, từ TP. Hồ Chí Minh." },
      { q: "Doanh nghiệp có cần phòng IT riêng không?", a: "Không cần. Nếu doanh nghiệp đã có đội IT hoặc ERP, Lumi sẽ phối hợp với đội ngũ đó. Chúng tôi phù hợp với doanh nghiệp đang hoạt động ổn định, cần đối tác kỹ thuật để triển khai và vận hành AI trên hệ thống hiện có. Phạm vi được thống nhất với người quyết định và người phụ trách quy trình." },
      { q: "Buổi tư vấn 30 phút có tốn phí không?", a: "Không. Buổi tư vấn dành cho doanh nghiệp đã xác định một việc cụ thể muốn đưa AI vào. Trong 30 phút, hai bên xem việc đó có phù hợp với AI không, đo kết quả bằng chỉ số nào và bước tiếp theo là gì." },
      { q: "Sau buổi tư vấn, chi phí thế nào?", a: "Mỗi bước có phạm vi và giá cố định, báo bằng văn bản trước khi bắt đầu. Sau mỗi bước, doanh nghiệp quyết định có làm tiếp hay không." },
      { q: "Có phải thay phần mềm đang dùng không?", a: "Không. Lumi kết nối với hệ thống doanh nghiệp đang dùng: email, bảng tính, chat, ERP hoặc CRM. Nhân sự không phải học thêm công cụ mới. Hệ thống nào không kết nối được, chúng tôi nói rõ ngay trong buổi tư vấn." },
      { q: "Dữ liệu của chúng tôi có an toàn không?", a: "AI chỉ thấy dữ liệu mà việc đó cần. Dữ liệu lưu ở đâu, dịch vụ AI nào được xử lý và ai có quyền truy cập đều ghi rõ trong thỏa thuận trước khi bắt đầu." },
      { q: "Nếu AI làm sai thì sao?", a: "Việc rủi ro luôn chuyển cho người duyệt, và độ chính xác được đo trên trường hợp thật của doanh nghiệp trước và sau khi đưa vào dùng." },
      { q: "Đội ngũ của chúng tôi cần bỏ ra bao nhiêu thời gian?", a: "Chủ yếu là thời gian của người đang làm việc đó: cho chúng tôi xem ví dụ thật, rồi cùng xem lại kết quả." },
      { q: "Bao lâu thì thấy kết quả?", a: "Một đợt triển khai thử cho số liệu trước và sau trong khoảng bốn tuần. Nếu không thấy giá trị, chúng tôi dừng sớm." },
    ],
  },
  book: {
    title: "Đã biết việc nào đang tốn kém? Tư vấn miễn phí 30 phút.",
    body: "Mang theo một việc cụ thể. Trong 30 phút, kỹ sư Lumi cùng doanh nghiệp xem AI có xử lý được việc đó không, đo kết quả bằng chỉ số nào và pilot đầu tiên gồm những gì. Buổi tư vấn và báo giá pilot đều miễn phí.",
    prep: { t: "Chuẩn bị", items: ["Việc đó, kèm 5–10 ví dụ thật (đã ẩn dữ liệu nhạy cảm)", "Ước tính số lượt mỗi tháng và số phút mỗi lượt", "Phần mềm đang dùng"] },
    after: { t: "Sau buổi tư vấn", items: ["Câu trả lời ban đầu: việc này có phù hợp với AI không?", "Ước tính sơ bộ số giờ và chi phí liên quan", "Báo giá pilot đầu tiên miễn phí, kèm cách đo thành công"] },
    cta: "Tư vấn miễn phí 30 phút",
    email: "Muốn trao đổi qua email? Viết cho",
    identity: "Cloudjet Solutions (Lumi) · Công ty tại Singapore 201708398E · Văn phòng TP.HCM: Tòa nhà F Central, 16A Lê Hồng Phong, Quận 10 · MST 0312033924",
  },
  updated: "Cập nhật",
  disclaimer: "Ví dụ, tiến độ và phép tính trên trang này đều là minh họa. Kết quả, giá và tích hợp được xác nhận theo từng dự án.",
};

export const fdeContent = { en, vi } as const;
export type FdeCopy = typeof en;
