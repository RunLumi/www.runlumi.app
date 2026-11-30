// FDE (forward-deployed engineering) page copy, EN and VI as peers.
// The page sells one outcome: AI applied to a costly manual task, saving time
// and cost, measured before anyone scales it. Source: the "Lumi FDE / Kỹ thuật
// gắn với kết quả" customer deck (11.2026). Every example, timeline and
// number is an illustration and is labelled as one; nothing here is a
// customer result, price or SLA.

export type FdeLocale = "en" | "vi";

export const fdeRoutes = {
  page: { en: "/fde", vi: "/vi/fde" },
  clients: { en: "/fde/clients", vi: "/vi/fde/clients" },
} as const;

interface Pair { t: string; d: string }
interface Step { n: string; t: string; d: string }
interface Outcome { t: string; d: string; win: string }
interface Shot { src: string; alt: string; caption: string }
interface Offer { t: string; time: string; d: string; get: string; steps?: string }
interface Qa { q: string; a: string }
interface AgentStep { t: string; d: string; chips?: string[]; tool?: string; score?: number }

const en = {
  lang: "en" as FdeLocale,
  meta: {
    title: "AI that saves your team time and money | Lumi FDE",
    description: "Lumi engineers apply AI to one costly manual task in your business, on the software you already use, and measure the hours and cost saved before you scale. Book a 30-minute call.",
  },
  nav: { playbook: "How we work", outcomes: "Outcomes", savings: "Savings", clients: "Clients", book: "Book a call", label: "FDE page" },
  hero: {
    eyebrow: "Lumi FDE · AI applied to real work",
    trend: "A Lumi engineer works beside your team until it runs",
    lines: ["Less manual work.", "Lower cost per task.", "Proven before you scale."],
    body: "Our engineers put AI to work on one task your team repeats every day, on the software you already use, and measure the time and cost saved with you.",
    primary: "Book a 30-minute call", secondary: "Who we have worked with",
    note: "Free 30-minute call · no product demo · bring one repetitive task",
    sheetLabel: "What you get",
    gains: [
      { t: "More done per person", d: "AI takes the repeat steps. Your team handles the exceptions." },
      { t: "Lower cost per task", d: "Fewer minutes, errors and rework on every case." },
      { t: "Proof, not promises", d: "Before-and-after numbers agreed with you, in four weeks." },
    ] as Pair[],
    sheetFoot: "Start with one task. Scale only what pays.",
  },
  agent: {
    label: "An AI agent at work", tag: "Illustration", caseLine: "Case A-1042 · incoming email",
    steps: [
      { t: "Read", d: "The customer asks to move delivery to 12 December." },
      { t: "Extract", d: "Fields pulled from the email", chips: ["Order A-1042", "New date 12/12", "Customer: Sen Trading"] },
      { t: "Check", d: "Order found in the ERP · stock available · no fee", tool: "erp.find_order" },
      { t: "Decide", d: "Confidence 0.97, above the 0.90 bar agreed with you", score: 97 },
      { t: "Act", d: "ERP updated · reply sent to the customer", tool: "erp.update_order" },
      { t: "Log", d: "Every step saved for review" },
    ] as AgentStep[],
    done: "Done in", seconds: "s", manual: "By hand: about 6 minutes",
    exception: { t: "Case A-1043", d: "Amount doesn't match the invoice. Sent to Lan to approve." },
    replay: "Replay",
  },
  evals: {
    tag: "Illustration", title: "Tested on 100 real past cases before launch",
    ok: "Handled correctly", human: "Sent to a person", result: "96 correct · 4 to a person · 0 wrong",
    bar: "Go-live bar agreed with you: at least 95% correct, the rest to a person, none wrong.",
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
    label: "How we work", title: "How AI actually gets into daily work.",
    body: "AI is improving faster than most businesses can put it to use. The savings come from fitting it to how your team really works. That is what FDE means: forward-deployed engineering, where a Lumi engineer works beside your team until the solution runs.",
    principles: [
      { t: "Sit where the work happens", d: "An engineer works beside the people doing the task, not from a slide deck." },
      { t: "Start where it matters", d: "We start with a task your leadership cares about, so the change lasts." },
      { t: "Working version first, polish later", d: "A version that runs on your real cases within weeks. We only polish what proves its value." },
      { t: "Results on a set date", d: "You see it working on your own data on a date we agree, before any wider rollout." },
      { t: "Cost per case keeps falling", d: "We track what each finished case costs, month after month." },
    ] as Pair[],
  },
  images: {
    manual: { src: "/fde/manual-work.jpg", alt: "A small-business desk covered in printed order lists, a highlighter, invoices and a laptop showing a spreadsheet.", caption: "Where the hours go: copying between files, chats and systems." },
    reconciliation: { src: "/fde/reconciliation.jpg", alt: "The packing corner of an online shop: parcels on shelves, a laptop and a checklist on a clipboard.", caption: "Matching parcels, orders and payouts by hand is a typical first task." },
    session: { src: "/fde/working-session.jpg", alt: "Two people at a meeting table reviewing a hand-drawn process flow beside a laptop.", caption: "Mapping the task on paper comes before any AI." },
    pairing: { src: "/fde/engineer-pairing.jpg", alt: "An engineer with code on his laptop points at a spreadsheet while an operations colleague holds an invoice, in a busy back office.", caption: "The engineer sits at the desk where the work happens." },
    approval: { src: "/fde/human-approval.jpg", alt: "A manager's hand about to tap an approve button on a phone, at a warehouse office desk.", caption: "Exceptions reach a person, on any device." },
  } as Record<"manual" | "reconciliation" | "session" | "pairing" | "approval", Shot>,
  savings: {
    label: "Savings", title: "See what one task is worth.", body: "Enter your numbers. We check them together before any work starts.",
    cases: "Cases per month", before: "Minutes per case today", after: "Minutes per case with AI", cost: "Staff cost per hour (VND)",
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
    promise: "If a step doesn't clearly save time or cost, we say so and stop.",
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
      { q: "What does the first call cost?", a: "Nothing. In 30 minutes we decide together whether a next step makes sense for your business." },
      { q: "Do we have to replace our software?", a: "No. We connect what you already use: email, spreadsheets, chat, your ERP or CRM. If a system can't be connected, we tell you on the call." },
      { q: "Is our data safe?", a: "AI sees only the data the task needs. Where data is stored, which AI services may process it and who has access are written into the agreement before we start." },
      { q: "What if the AI gets something wrong?", a: "Anything risky goes to a person for approval, and we measure accuracy on your real cases before and after launch." },
      { q: "How soon will we see results?", a: "A sprint shows before-and-after numbers in about four weeks. If the value isn't there, we stop early." },
    ] as Qa[],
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
  nav: { playbook: "Cách chúng tôi làm", outcomes: "Hiệu quả", savings: "Tiết kiệm", clients: "Khách hàng", book: "Đặt lịch", label: "Trang FDE" },
  hero: {
    eyebrow: "Lumi FDE · Đưa AI vào việc thật",
    trend: "Kỹ sư Lumi làm cạnh đội của bạn tới khi việc chạy được",
    lines: ["Bớt việc thủ công.", "Giảm chi phí mỗi việc.", "Đo được rồi mới mở rộng."],
    body: "Kỹ sư của chúng tôi đưa AI vào một việc đội của bạn lặp lại mỗi ngày, trên phần mềm đang dùng, và cùng bạn đo thời gian, chi phí tiết kiệm được.",
    primary: "Đặt lịch trao đổi 30 phút", secondary: "Khách hàng đã làm việc cùng",
    note: "Miễn phí 30 phút · không cần demo · mang theo một việc lặp lại",
    sheetLabel: "Bạn nhận được",
    gains: [
      { t: "Mỗi người làm được nhiều hơn", d: "AI lo các bước lặp lại. Đội của bạn xử lý ngoại lệ." },
      { t: "Chi phí mỗi việc thấp hơn", d: "Ít phút hơn, ít lỗi hơn, ít làm lại hơn trên từng ca." },
      { t: "Bằng chứng, không phải lời hứa", d: "Số liệu trước và sau thống nhất cùng bạn, trong bốn tuần." },
    ],
    sheetFoot: "Bắt đầu từ một việc. Chỉ mở rộng khi có lời.",
  },
  agent: {
    label: "Một AI agent đang làm việc", tag: "Minh họa", caseLine: "Ca A-1042 · email đến",
    steps: [
      { t: "Đọc", d: "Khách xin dời ngày giao sang 12/12." },
      { t: "Trích xuất", d: "Thông tin lấy từ email", chips: ["Đơn A-1042", "Ngày mới 12/12", "Khách: Công ty Sen"] },
      { t: "Kiểm tra", d: "Tìm thấy đơn trong ERP · còn hàng · không phát sinh phí", tool: "erp.find_order" },
      { t: "Quyết định", d: "Độ tin cậy 0,97, trên ngưỡng 0,90 đã thống nhất với bạn", score: 97 },
      { t: "Thực hiện", d: "Đã cập nhật ERP · đã trả lời khách", tool: "erp.update_order" },
      { t: "Ghi nhận", d: "Mọi bước được lưu để kiểm tra lại" },
    ],
    done: "Xong trong", seconds: "giây", manual: "Làm tay: khoảng 6 phút",
    exception: { t: "Ca A-1043", d: "Số tiền lệch hóa đơn. Đã chuyển chị Lan duyệt." },
    replay: "Xem lại",
  },
  evals: {
    tag: "Minh họa", title: "Thử trên 100 ca thật trước khi đưa vào dùng",
    ok: "Xử lý đúng", human: "Chuyển người duyệt", result: "96 đúng · 4 chuyển người · 0 sai",
    bar: "Ngưỡng đưa vào dùng đã thống nhất: ít nhất 95% đúng, còn lại chuyển người, không ca nào sai.",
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
    label: "Cách chúng tôi làm", title: "AI thực sự đi vào công việc hằng ngày như thế nào.",
    body: "AI tiến bộ nhanh hơn tốc độ hầu hết doanh nghiệp kịp đưa vào dùng. Phần tiết kiệm đến từ việc may đo AI theo đúng cách đội của bạn làm việc. Đó là FDE (forward-deployed engineering): kỹ sư Lumi làm cạnh đội của bạn tới khi giải pháp chạy được.",
    principles: [
      { t: "Ngồi cạnh nơi công việc diễn ra", d: "Kỹ sư làm cạnh người đang làm việc đó, không phải qua slide." },
      { t: "Bắt đầu từ việc quan trọng", d: "Chọn việc mà lãnh đạo doanh nghiệp quan tâm, để thay đổi được duy trì." },
      { t: "Chạy được trước, hoàn thiện sau", d: "Bản chạy được trên ca thật của bạn trong vài tuần. Chỉ hoàn thiện phần đã chứng minh giá trị." },
      { t: "Trình bày kết quả đúng hẹn", d: "Bạn thấy hệ thống chạy trên dữ liệu của chính mình vào ngày đã hẹn, trước khi triển khai rộng." },
      { t: "Chi phí mỗi ca giảm dần", d: "Theo dõi chi phí cho mỗi ca hoàn thành, qua từng tháng." },
    ],
  },
  images: {
    manual: { src: "/fde/manual-work.jpg", alt: "Bàn làm việc của một doanh nghiệp nhỏ với danh sách đơn hàng in sẵn, bút dạ quang, hóa đơn và laptop mở bảng tính.", caption: "Thời gian trôi đi ở đâu: chép qua lại giữa file, tin nhắn và hệ thống." },
    reconciliation: { src: "/fde/reconciliation.jpg", alt: "Góc đóng gói của một shop online: kệ thùng hàng, laptop và danh sách kiểm tra trên bìa kẹp.", caption: "Đối chiếu kiện hàng, đơn và tiền về bằng tay là việc thường được chọn đầu tiên." },
    session: { src: "/fde/working-session.jpg", alt: "Hai người bên bàn họp xem sơ đồ quy trình vẽ tay cạnh laptop.", caption: "Vẽ lại quy trình trên giấy, trước khi đụng tới AI." },
    pairing: { src: "/fde/engineer-pairing.jpg", alt: "Kỹ sư mở mã nguồn trên laptop, chỉ vào bảng tính trong khi đồng nghiệp vận hành cầm hóa đơn, tại một văn phòng đông người.", caption: "Kỹ sư ngồi ngay tại bàn nơi công việc diễn ra." },
    approval: { src: "/fde/human-approval.jpg", alt: "Tay người quản lý sắp bấm nút duyệt trên điện thoại, tại bàn làm việc trong kho hàng.", caption: "Ngoại lệ được chuyển tới người duyệt, trên mọi thiết bị." },
  },
  savings: {
    label: "Tiết kiệm", title: "Xem một việc đáng giá bao nhiêu.", body: "Nhập số liệu của bạn. Chúng ta kiểm tra lại cùng nhau trước khi bắt tay làm.",
    cases: "Số ca mỗi tháng", before: "Phút mỗi ca hiện nay", after: "Phút mỗi ca khi có AI", cost: "Chi phí nhân sự mỗi giờ (VND)",
    hours: "Giờ tiết kiệm mỗi tháng", money: "Chi phí tiết kiệm mỗi tháng", year: "mỗi năm", unit: "giờ", today: "Hiện nay", withAi: "Có AI", perCase: "phút mỗi ca",
    badge: "Minh họa",
    caveat: "Phép tính minh họa, không phải kết quả khách hàng hay cam kết. Chưa trừ chi phí AI, kiểm tra và vận hành; những khoản này chúng ta tính cùng nhau trong buổi trao đổi.",
  },
  offers: {
    label: "Cách bắt đầu", title: "Bắt đầu nhỏ. Chỉ mở rộng phần đã chứng minh.",
    items: [
      { t: "Đánh giá AI", time: "1–2 tuần", d: "Cùng đội của bạn vẽ lại một việc, đo thời gian, chi phí và lỗi hiện tại, rồi nói rõ AI có thể tiết kiệm được bao nhiêu.", get: "Báo cáo nên làm hay không, kèm số liệu" },
      { t: "Triển khai thử", time: "4 tuần", d: "Kỹ sư xây trên phần mềm bạn đang dùng và chạy trên ca thật; việc rủi ro luôn có người duyệt.", get: "Kết quả trước và sau trên chính dữ liệu của bạn", steps: "Tuần 1 đo · 2 xây · 3 chạy · 4 quyết định" },
      { t: "Vận hành và mở rộng", time: "Hằng tháng", d: "Giữ hệ thống chính xác khi công việc thay đổi, rồi làm tiếp việc thứ hai, tận dụng những gì đã xây.", get: "Theo dõi, sửa lỗi và thêm việc mới trong một kế hoạch" },
    ],
    promise: "Nếu một bước không tiết kiệm rõ thời gian hay chi phí, chúng tôi nói thẳng và dừng.",
    note: "Mỗi bước có phạm vi và chi phí cố định, chốt bằng văn bản trước khi bắt đầu.",
  },
  trust: {
    label: "An toàn từ đầu", title: "Dữ liệu của bạn, quyền của bạn, không bị phụ thuộc.",
    items: [
      { t: "Quyền vừa đủ", d: "AI chỉ thấy dữ liệu mà việc đó cần." },
      { t: "Người duyệt", d: "Ngoại lệ và quyết định quan trọng vẫn do đội của bạn." },
      { t: "Kiểm thử trước khi dùng thật", d: "Thử AI trên ca thật của bạn và cùng thống nhất ngưỡng chính xác trước khi đưa vào dùng." },
      { t: "Không bị phụ thuộc", d: "Giữ nguyên phần mềm đang dùng. Chọn mô hình AI theo từng việc, bàn giao quy trình, bộ kiểm thử và hướng dẫn như đã thỏa thuận bằng văn bản." },
    ],
  },
  faq: {
    label: "Câu hỏi thường gặp", title: "Những điều khách hỏi trước khi đặt lịch.",
    items: [
      { q: "Buổi trao đổi đầu tiên tốn phí không?", a: "Không. Trong 30 phút, chúng ta cùng xem có nên làm bước tiếp theo cho doanh nghiệp của bạn hay không." },
      { q: "Có phải thay phần mềm đang dùng không?", a: "Không. Chúng tôi kết nối với thứ bạn đang dùng: email, bảng tính, chat, ERP hoặc CRM. Hệ thống nào không kết nối được, chúng tôi nói rõ ngay trong buổi trao đổi." },
      { q: "Dữ liệu của chúng tôi có an toàn không?", a: "AI chỉ thấy dữ liệu mà việc đó cần. Dữ liệu lưu ở đâu, dịch vụ AI nào được xử lý và ai có quyền truy cập đều ghi rõ trong thỏa thuận trước khi bắt đầu." },
      { q: "Nếu AI làm sai thì sao?", a: "Việc rủi ro luôn chuyển cho người duyệt, và độ chính xác được đo trên ca thật của bạn trước và sau khi đưa vào dùng." },
      { q: "Bao lâu thì thấy kết quả?", a: "Một đợt triển khai thử cho số liệu trước và sau trong khoảng bốn tuần. Nếu không thấy giá trị, chúng tôi dừng sớm." },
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
