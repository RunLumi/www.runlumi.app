// FDE (forward-deployed engineering) page copy, EN and VI as peers.
// Source: the "Lumi FDE / Kỹ thuật gắn với kết quả" customer deck (11.2026).
// Every diagram, timeline and number here is an illustration and is labelled
// as one; nothing on this page is a customer result, price or SLA.

export type FdeLocale = "en" | "vi";

export const fdeRoutes = {
  page: { en: "/fde", vi: "/vi/fde" },
  clients: { en: "/fde/clients", vi: "/vi/fde/clients" },
} as const;

interface Step { n: string; t: string; d: string }
interface Pair { t: string; d: string }

const en = {
  lang: "en" as FdeLocale,
  meta: {
    title: "FDE: engineers who put the fix into daily work | Lumi",
    description: "Lumi's forward-deployed engineers work with your team on one repetitive workflow: connect the software you already use, test on real cases and measure the result. Book a 30-minute triage call.",
  },
  nav: { how: "How it works", example: "Example", pilot: "4-week trial", clients: "Clients", book: "Book a call", label: "FDE page" },
  hero: {
    eyebrow: "FDE · Forward-deployed engineers",
    lines: ["Engineers beside your team.", "The right problem solved.", "The fix in daily work."],
    body: "We work with your team on the jobs that repeat every day, use the software you already have, and judge the work by results you can measure.",
    primary: "Book a 30-minute triage call", secondary: "Who we have worked with",
    note: "30 minutes · no product demo · bring one real workflow",
    sheetLabel: "One workflow, run for real",
    steps: [{ n: "01", t: "Understand", d: "Real work, real cases" }, { n: "02", t: "Build", d: "Connect and test" }, { n: "03", t: "Measure", d: "Results you can count" }] as Step[],
    sheetFoot: "Start with one job. Keep what works.",
  },
  strip: { label: "Cloudjet Solutions, the company behind Lumi, has worked with", more: "See the full list" },
  problem: {
    label: "Where the day goes", title: "The software runs. The handoffs stall.", body: "The cost sits in the manual steps between systems.",
    systems: [{ t: "Email", d: "Requests arrive" }, { t: "Excel / Sheets", d: "Figures copied by hand" }, { t: "Zalo / chat", d: "Constant reminders" }, { t: "ERP / CRM", d: "Data entered again" }] as Pair[],
    loop: ["Read", "Copy", "Check", "Remind", "Re-check"],
    punch: "People are doing the software's job.",
    aside: "You don't need AI for the sake of it. You need fewer manual steps, clear exceptions and fewer misses.",
    caption: "Illustrative workflow. On the call we redraw it with yours.",
  },
  how: {
    label: "How we work", title: "One workflow. One owner. One clear result.", body: "You don't need AI across the whole company on day one.",
    steps: [
      { n: "01", t: "Understand · pick the right job", d: "We record the real steps, the exceptions, the volume and the effort." },
      { n: "02", t: "Build · with your team", d: "We connect, automate and test on the real workflow straight away." },
      { n: "03", t: "Measure · with you", d: "Before and after. Continue, adjust or stop, based on the numbers." },
    ] as Step[],
    promise: "If it doesn't clearly improve, we won't recommend expanding.",
  },
  fde: {
    label: "What is an FDE?", title: "An engineer who stays until it runs.",
    body: "Not only advice. We learn the work, write the software, deploy it and fix what comes up.",
    steps: [
      { n: "01", t: "Observe", d: "Work with the people who do the job, including the hard cases." },
      { n: "02", t: "Define", d: "Agree the inputs, rules, limits and acceptance criteria." },
      { n: "03", t: "Build and test", d: "Write code, configure, connect systems and test." },
      { n: "04", t: "See it through", d: "Handle exceptions, fix issues and hand over with a named owner." },
    ] as Step[],
    roles: [{ t: "You", d: "set the goal" }, { t: "The FDE", d: "delivers it" }, { t: "Your users", d: "confirm it works" }] as Pair[],
    note: "You keep every business decision and grant every access.",
  },
  example: {
    label: "Illustrative example", title: "Stop reconciling the same order three times.",
    body: "Matching orders against marketplace payouts is easy to measure, so it makes a clear example.",
    before: { t: "Before · a person does every step", items: ["Download a file from each sales channel", "Match payments line by line", "Hunt for wrong or missing orders", "Message whoever handles exceptions", "Rebuild the end-of-day report"] },
    after: { t: "After · the system does the repeat work", items: ["Pull only the data it has been given access to", "Match by clear, agreed rules", "Flag mismatches with the source data", "Ask for approval before anything risky", "Keep the status of every case"] },
    badge: "Illustration",
    caveat: "Not a customer result. Integrations, access and exceptions are checked per project. Not selling online? We use a workflow you care about instead.",
  },
  connect: {
    label: "Connect, don't replace", title: "Keep your software. Remove the work in between.", body: "We connect only what the agreed result needs.",
    inputs: [{ t: "Email / forms", d: "Requests" }, { t: "Sheets / CRM", d: "Data" }, { t: "ERP / other", d: "Transactions" }] as Pair[],
    core: { t: "The agreed workflow", flow: "Read → Check → Act", d: "Rules, tools, errors and limits" },
    outputs: [{ t: "People", d: "Approve exceptions" }, { t: "Source system", d: "Updated and checked" }] as Pair[],
    principles: ["Least access", "Approval in the right place", "A measurable result"],
    caveat: "This shows the approach, not a ready-made integration with every product. The survey checks APIs, exports, data quality, access, failure modes and what data may be sent to AI.",
  },
  economics: {
    label: "The economics", title: "Count the effort saved, not the demos.", body: "Agree the numbers before and after. Try yours:",
    measures: [{ t: "Volume", d: "How many cases?" }, { t: "Time", d: "Minutes per case" }, { t: "Quality", d: "Errors and misses" }, { t: "Exceptions", d: "Share needing approval" }] as Pair[],
    cases: "Cases per month", before: "Minutes per case today", after: "Minutes per case after",
    result: "Hours saved per month", unit: "hours",
    caveat: "Illustrative arithmetic, not a customer result or a promise. It leaves out the cost of exceptions, review, AI and running the system. We count those together on the call.",
  },
  pilot: {
    label: "Start small, measure clearly", title: "Try it small first. Scale only what works.",
    body: "An illustrative four-week plan. The real one depends on your data and complexity.",
    weeks: [
      { n: "Week 1", t: "Understand", d: "See real cases, take a baseline, agree access." },
      { n: "Week 2", t: "Build", d: "Connect, build the first version, test the failure cases too." },
      { n: "Week 3", t: "Supervised run", d: "Run with oversight, log exceptions and how they were fixed." },
      { n: "Week 4", t: "Decide", d: "Compare results and hand over: continue, adjust or stop." },
    ] as Step[],
    foot: "We expand only when you see clear evidence. We can stop in week one if the value is low or access is missing.",
  },
  trust: {
    label: "Control from day one", title: "Controls come first, not later.",
    body: "We agree what the system may do, what a person must approve, and how it is checked.",
    items: [
      { t: "Access", d: "Only the data and actions that are needed." },
      { t: "Approval", d: "The owner approves exceptions and important decisions." },
      { t: "Traceable", d: "You can see where data came from and the state of every action." },
      { t: "Safe on failure", d: "A plan for missing data, broken connections and undoing a step." },
    ] as Pair[],
    foot: "Security, data storage, third-party AI and operations are written into the proposal for each project.",
  },
  fit: {
    label: "When does it make sense?", title: "Not every job needs AI.",
    body: "Start where work repeats often, can be measured and costs enough effort to be worth it.",
    yes: { t: "A good place to start", items: ["Repeats many times a week", "You have examples of normal and hard cases", "The data may be used", "Steps or waiting time can be cut"] },
    no: { t: "Not yet", items: ["Rare, and cheap when it happens", "Missing data or access", "Every case needs an expert's decision", "Nobody to trial and accept it"] },
    foot: "Sometimes the answer is a better process or a better report, not new software. We will say so.",
  },
  handover: {
    label: "Clear handover", title: "Something you can use, not a dependency.",
    body: "Deliverables and ownership are written down before work starts.",
    deliver: { t: "What we expect to hand over", items: ["Workflow map and acceptance criteria", "Automation or integration within scope", "Test scripts for normal and exception cases", "Operating and troubleshooting guide", "Before-and-after results report"] },
    agree: { t: "Agreed before we start", items: ["Who decides and accepts the work", "Access, and limits on handling data", "Scope, and how new requests are handled", "Fees for APIs, software and third-party infrastructure", "Support, maintenance and handover at the end"] },
    foot: "Scope, cost, timeline, acceptance and data rights are agreed in writing.",
  },
  book: {
    label: "Pick your first job", title: "Bring one workflow that's a mess.",
    body: "In 30 minutes we'll see together whether it is worth automating, and what the first small win is.",
    prep: { t: "Bring", items: ["5–10 real examples, sensitive details removed", "Rough cases per month and minutes per case", "The systems in use and who looks after them"] },
    after: { t: "You leave with", items: ["One specific problem worth trying", "The limits and risks, made clear", "A small trial with a measure of success"] },
    questions: { t: "Five questions we'll ask", items: ["What starts this job?", "How many cases are there a month?", "Which step takes the most effort?", "What always needs a check or an approval?", "What result would count as success?"] },
    email: "Prefer email? Write to",
  },
  disclaimer: "Diagrams, timelines and calculations on this page are illustrations. Results, prices, integrations, data handling and staffing are confirmed per project.",
};

const vi: typeof en = {
  lang: "vi",
  meta: {
    title: "FDE: kỹ sư đồng hành đưa giải pháp vào vận hành | Lumi",
    description: "Kỹ sư FDE của Lumi cùng đội của bạn giải quyết một việc lặp đi lặp lại: kết nối phần mềm đang có, thử trên ca thật và đo kết quả. Đặt lịch trao đổi 30 phút.",
  },
  nav: { how: "Cách làm", example: "Ví dụ", pilot: "Thử 4 tuần", clients: "Khách hàng", book: "Đặt lịch", label: "Trang FDE" },
  hero: {
    eyebrow: "FDE · Kỹ sư đồng hành triển khai",
    lines: ["Kỹ sư sát việc.", "Giải đúng vấn đề.", "Đưa giải pháp vào vận hành."],
    body: "Cùng đội của bạn giải quyết việc lặp đi lặp lại. Tận dụng phần mềm đang có. Đo hiệu quả bằng kết quả thật.",
    primary: "Đặt lịch trao đổi 30 phút", secondary: "Khách hàng đã làm việc cùng",
    note: "30 phút · không cần demo sản phẩm · mang theo một quy trình thật",
    sheetLabel: "Một quy trình chạy thật",
    steps: [{ n: "01", t: "Hiểu", d: "Việc thật, ca thật" }, { n: "02", t: "Làm", d: "Kết nối và kiểm thử" }, { n: "03", t: "Đo", d: "Hiệu quả đo được" }],
    sheetFoot: "Bắt đầu từ một việc. Giữ thứ hiệu quả.",
  },
  strip: { label: "Cloudjet Solutions, công ty phát triển Lumi, đã làm việc với", more: "Xem toàn bộ danh sách" },
  problem: {
    label: "Vướng mắc mỗi ngày", title: "Phần mềm vẫn chạy. Việc chuyển giao thì tắc.", body: "Chi phí nằm ở những bước thủ công giữa các hệ thống.",
    systems: [{ t: "Email", d: "Yêu cầu đến" }, { t: "Excel / Sheets", d: "Số liệu chép tay" }, { t: "Zalo / chat", d: "Nhắc nhau liên tục" }, { t: "ERP / CRM", d: "Nhập lại dữ liệu" }],
    loop: ["Đọc", "Chép", "Soát", "Nhắc", "Soát lại"],
    punch: "Người đang làm thay phần mềm.",
    aside: "Không cần thêm “AI cho có”. Cần bớt thao tác tay, rõ ngoại lệ, ít bỏ sót.",
    caption: "Quy trình minh họa. Trong buổi trao đổi, chúng ta vẽ lại theo quy trình của bạn.",
  },
  how: {
    label: "Cách chúng tôi làm", title: "Một quy trình. Một đầu mối. Một kết quả rõ ràng.", body: "Không cần triển khai AI cho cả công ty ngay từ đầu.",
    steps: [
      { n: "01", t: "Hiểu · chọn đúng việc cần làm", d: "Ghi nhận các bước thực tế, ngoại lệ, khối lượng và công sức." },
      { n: "02", t: "Làm · cùng đội của bạn", d: "Kết nối, tự động hóa và thử ngay trên quy trình thực tế." },
      { n: "03", t: "Đo · cùng bạn", d: "So trước và sau. Tiếp tục, điều chỉnh hoặc dừng dựa trên dữ liệu." },
    ],
    promise: "Nếu chưa cải thiện rõ rệt, chúng tôi không khuyên mở rộng.",
  },
  fde: {
    label: "FDE là gì?", title: "Kỹ sư đồng hành tới khi việc chạy được.",
    body: "Không chỉ tư vấn: cùng tìm hiểu, viết phần mềm, triển khai và sửa vướng mắc.",
    steps: [
      { n: "01", t: "Quan sát", d: "Làm việc với người thực hiện; xem cả những ca khó." },
      { n: "02", t: "Chốt bài toán", d: "Chốt dữ liệu đầu vào, quy tắc, giới hạn và tiêu chí nghiệm thu." },
      { n: "03", t: "Xây và kiểm thử", d: "Viết mã, cấu hình, kết nối hệ thống và kiểm thử." },
      { n: "04", t: "Theo đến cùng", d: "Xử lý ngoại lệ, sửa lỗi phát sinh và bàn giao rõ người phụ trách." },
    ],
    roles: [{ t: "Khách hàng", d: "chốt mục tiêu" }, { t: "FDE", d: "triển khai" }, { t: "Người dùng", d: "xác nhận hiệu quả" }],
    note: "Bạn vẫn quyết định về nghiệp vụ và là người cấp quyền.",
  },
  example: {
    label: "Ví dụ minh họa", title: "Đừng đối soát một đơn hàng ba lần.",
    body: "Đối soát đơn hàng và tiền sàn dễ đo lường, nên là một ví dụ rõ ràng.",
    before: { t: "Trước · người làm từng bước", items: ["Tải file từ từng kênh bán", "Đối chiếu tiền từng dòng", "Tìm đơn sai hoặc bị thiếu", "Nhắn người xử lý ngoại lệ", "Tổng hợp lại báo cáo cuối ngày"] },
    after: { t: "Sau · hệ thống làm việc lặp", items: ["Chỉ lấy dữ liệu đã được cấp quyền", "Tự đối chiếu theo quy tắc đã thống nhất", "Báo khoản lệch kèm dữ liệu gốc", "Xin duyệt trước khi xử lý việc rủi ro", "Lưu trạng thái từng trường hợp"] },
    badge: "Minh họa",
    caveat: "Không phải kết quả khách hàng. Tích hợp, quyền truy cập và ngoại lệ được kiểm chứng theo từng dự án. Không bán hàng online? Chúng ta đổi sang quy trình bạn đang quan tâm.",
  },
  connect: {
    label: "Kết nối, không thay thế", title: "Giữ phần mềm cũ. Bỏ bớt việc ở giữa.", body: "Chỉ kết nối những gì thật sự cần để đạt kết quả đã thống nhất.",
    inputs: [{ t: "Email / biểu mẫu", d: "Yêu cầu" }, { t: "Sheets / CRM", d: "Dữ liệu" }, { t: "ERP / khác", d: "Giao dịch" }],
    core: { t: "Quy trình đã chốt", flow: "Đọc → Soát → Làm", d: "Quy tắc, công cụ, lỗi và giới hạn" },
    outputs: [{ t: "Con người", d: "Duyệt ngoại lệ" }, { t: "Hệ thống gốc", d: "Cập nhật và kiểm tra" }],
    principles: ["Cấp quyền vừa đủ", "Duyệt đúng chỗ", "Đo được kết quả"],
    caveat: "Sơ đồ mô tả cách triển khai, không cam kết có sẵn tích hợp với mọi phần mềm. Khảo sát làm rõ API, đường xuất dữ liệu, chất lượng dữ liệu, quyền, lỗi hệ thống và ranh giới gửi dữ liệu cho AI.",
  },
  economics: {
    label: "Bài toán kinh tế", title: "Đo công sức giảm được, không đếm buổi demo.", body: "Thống nhất số liệu trước và sau khi triển khai. Thử với số của bạn:",
    measures: [{ t: "Số lượt", d: "Bao nhiêu ca?" }, { t: "Thời gian", d: "Phút mỗi ca" }, { t: "Chất lượng", d: "Lỗi, bỏ sót" }, { t: "Ngoại lệ", d: "Tỷ lệ phải duyệt" }],
    cases: "Số ca mỗi tháng", before: "Phút mỗi ca hiện nay", after: "Phút mỗi ca sau khi làm",
    result: "Giờ giảm được mỗi tháng", unit: "giờ",
    caveat: "Phép tính minh họa, không phải kết quả khách hàng hay cam kết tiết kiệm. Chưa trừ chi phí ngoại lệ, kiểm tra, AI và vận hành. Những khoản này chúng ta tính cùng nhau trong buổi trao đổi.",
  },
  pilot: {
    label: "Bắt đầu nhỏ, đo rõ", title: "Thử nhỏ trước. Hiệu quả mới mở rộng.",
    body: "Lộ trình bốn tuần minh họa. Thực tế tùy dữ liệu và độ phức tạp.",
    weeks: [
      { n: "Tuần 1", t: "Hiểu việc", d: "Xem ca thật, đo ban đầu và chốt quyền truy cập." },
      { n: "Tuần 2", t: "Xây", d: "Kết nối, làm bản đầu, thử cả tình huống lỗi." },
      { n: "Tuần 3", t: "Chạy thử", d: "Chạy có giám sát, ghi lại ngoại lệ và cách sửa." },
      { n: "Tuần 4", t: "Quyết định", d: "Đối chiếu kết quả, bàn giao; chọn tiếp tục, sửa hoặc dừng." },
    ],
    foot: "Chỉ mở rộng khi bạn thấy bằng chứng rõ ràng. Có thể dừng ngay tuần một nếu ít giá trị hoặc thiếu quyền truy cập.",
  },
  trust: {
    label: "Tin cậy từ chi tiết", title: "Kiểm soát phải có từ đầu, không làm sau.",
    body: "Thống nhất việc máy được làm, việc người phải duyệt và cách kiểm tra.",
    items: [
      { t: "Phân quyền", d: "Chỉ cấp dữ liệu và quyền thao tác cần thiết." },
      { t: "Phê duyệt", d: "Người phụ trách duyệt ngoại lệ và quyết định quan trọng." },
      { t: "Có căn cứ", d: "Biết dữ liệu từ đâu, thao tác đang ở trạng thái nào." },
      { t: "An toàn khi lỗi", d: "Có cách xử lý khi thiếu dữ liệu, kết nối lỗi hoặc cần hoàn tác." },
    ],
    foot: "Bảo mật, lưu trữ, AI bên thứ ba và vận hành được ghi rõ trong đề xuất của từng dự án.",
  },
  fit: {
    label: "Khi nào nên làm?", title: "Không phải việc nào cũng cần AI.",
    body: "Ưu tiên việc lặp nhiều, có cách đo và đủ tốn công để đáng làm.",
    yes: { t: "Nên bắt đầu", items: ["Lặp nhiều lần mỗi tuần", "Có ví dụ cả ca thường và ca khó", "Có dữ liệu được phép sử dụng", "Có thể bớt thao tác hoặc thời gian chờ"] },
    no: { t: "Chưa nên bắt đầu", items: ["Ít phát sinh, chi phí thấp", "Thiếu dữ liệu hoặc quyền truy cập", "Ca nào cũng cần chuyên gia quyết định", "Không có người dùng thử và nghiệm thu"] },
    foot: "Đôi khi chỉ cần sửa quy trình hoặc làm báo cáo tốt hơn, không cần phần mềm mới. Khi đó chúng tôi sẽ nói thẳng.",
  },
  handover: {
    label: "Bàn giao minh bạch", title: "Bàn giao thứ dùng được, không tạo phụ thuộc.",
    body: "Sản phẩm bàn giao và quyền sở hữu được ghi rõ trước khi bắt đầu.",
    deliver: { t: "Dự kiến bàn giao", items: ["Sơ đồ quy trình và tiêu chí nghiệm thu", "Tự động hóa hoặc tích hợp trong phạm vi", "Kịch bản thử ca thường và ngoại lệ", "Hướng dẫn vận hành và xử lý lỗi", "Báo cáo kết quả trước và sau"] },
    agree: { t: "Thống nhất trước", items: ["Ai quyết định và nghiệm thu", "Quyền truy cập và giới hạn xử lý dữ liệu", "Phạm vi và cách xử lý yêu cầu phát sinh", "Phí API, phần mềm, hạ tầng bên thứ ba", "Hỗ trợ, bảo trì và bàn giao khi kết thúc"] },
    foot: "Phạm vi, chi phí, tiến độ, nghiệm thu và quyền dữ liệu được chốt bằng văn bản.",
  },
  book: {
    label: "Chọn việc đầu tiên", title: "Chỉ cần mang đến một quy trình đang rối.",
    body: "Trong 30 phút, cùng xem việc đó có đáng tự động hóa không và thắng lợi nhỏ đầu tiên là gì.",
    prep: { t: "Chuẩn bị", items: ["5–10 ví dụ thật, đã ẩn thông tin nhạy cảm", "Ước tính số lượt mỗi tháng và số phút mỗi lượt", "Hệ thống đang dùng và người phụ trách"] },
    after: { t: "Sau buổi trao đổi", items: ["Một bài toán cụ thể đáng thử", "Những giới hạn và rủi ro đã rõ", "Thử nghiệm nhỏ với tiêu chí đo lường"] },
    questions: { t: "5 câu hỏi chúng tôi sẽ hỏi", items: ["Việc này bắt đầu khi điều gì xảy ra?", "Mỗi tháng có bao nhiêu trường hợp?", "Bước nào khiến người làm tốn công nhất?", "Việc nào luôn cần kiểm tra hoặc phê duyệt?", "Kết quả nào đủ để xem là thành công?"] },
    email: "Muốn trao đổi qua email? Viết cho",
  },
  disclaimer: "Sơ đồ, tiến độ và phép tính trên trang này đều là minh họa. Kết quả thực tế, giá, tích hợp, xử lý dữ liệu và nhân sự được xác nhận theo phạm vi từng dự án.",
};

export const fdeContent = { en, vi } as const;
export type FdeCopy = typeof en;
