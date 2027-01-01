import { company } from "./company";

/*
 * Landing copy for RunLumi — 2027 direction: offline-first niche software,
 * developer tools and ad-free games distributed globally across desktop,
 * mobile and zero-backend web surfaces.
 *
 * Every product count and status below comes from verified repository and
 * store-registry snapshots (2027-01-01). Keep shipped releases distinct from
 * apps in review or early prototypes, and avoid hype language.
 */
export const content = {
  en: {
    lang: "en",
    path: "/",
    switchPath: "/vi",
    switchLabel: "VI",
    meta: {
      title: "RunLumi — Offline-first software, dev tools & games",
      description:
        "RunLumi builds focused, offline-first software, developer tools and ad-free games for Mac, Windows, iPhone, Android and the web. One clear job per product, running locally on your device.",
    },
    nav: {
      catalog: "Products",
      how: "How we build",
      stack: "Architecture",
      trust: "Principles",
      blog: "Journal",
      contact: "Get in touch",
    },
    mail: {
      subject: "Hello RunLumi",
      body: "Hello Lumi,\n\nWhich product or workflow you are writing about:\nDevice and operating system:\nWhat you need or noticed:\n",
    },
    hero: {
      eyebrow: "RUNLUMI · OFFLINE-FIRST SOFTWARE FOUNDRY",
      titleA: "Small software,",
      titleB: "built to stay yours.",
      body: "RunLumi builds focused, offline-first desktop apps, browser utilities, developer tools and ad-free puzzle games. One clear job per product, running locally on your device — no account walls, no cloud bloat, no unnecessary subscriptions.",
      primary: "Explore the catalog",
      secondary: "Browse Mac apps",
      secondaryHref: "/mac-apps/",
      note: "Built by Cloudjet Solutions Pte. Ltd. Native apps on Apple, Google and Microsoft stores, plus zero-backend tools in your browser.",
      example: {
        label: "LIVE SURFACES ON RUNLUMI.APP",
        code: "2027 / 01",
        brand: "RunLumi Portfolio",
        tag: "Live",
        query: "“One clear job per tool. Local on your device, self-serve worldwide.”",
        divider: "SHIPPED PRODUCT LINES",
        dock: "Explore all product surfaces",
        caption: "Native desktop & mobile · zero-backend web · local MCP & CLI",
      },
      systemLabel: "RunLumi live product surfaces as of January 2027",
      systemItems: [
        {
          n: "01",
          role: "Desktop",
          name: "Mac & Windows Apps",
          detail: "4 live on Mac App Store · 16 live on Microsoft Store",
          href: "/mac-apps/",
        },
        {
          n: "02",
          role: "Web & CLI",
          name: "Web Apps, Dev Tools & Skills",
          detail: "500 web utilities · 62 dev tools · 55 MCP tools · 10 skills",
          href: "/webapps",
        },
        {
          n: "03",
          role: "Games",
          name: "Ad-Free Offline Games",
          detail: "42 iOS · 56 Google Play · 30 browser games",
          href: "/games/",
        },
        {
          n: "04",
          role: "Mobile",
          name: "iPhone & Android Utilities",
          detail: "27 live on iOS App Store · 4 live on Google Play",
          href: "/apps/",
        },
      ],
      systemFoot: "Local execution by default. Your files stay on your device.",
    },
    thesis: {
      label: "2027 DIRECTION",
      title: "Focused offline software shouldn’t require a cloud account or monthly rent.",
      body: "Modern engineering lets a small, disciplined team ship clean, native, single-purpose software directly to people worldwide. Instead of chasing bloated cloud wrappers, we build fast local tools and calm, ad-free games that keep your files on your own hardware and let real usage decide what grows next.",
    },
    day: {
      label: "01 / HOW WE BUILD & NARROW",
      title: "Ship real tools. Measure real pull. Deepen what earns use.",
      body: "We build on shared native and zero-backend foundations, distribute directly through app stores and search, and invest engineering time only where real people show up and stay.",
      moments: [
        {
          time: "ONE JOB",
          title: "Finish one narrow workflow completely.",
          body: "Redacting a legal PDF on Mac, diffing an OpenAPI spec locally, logging a field inspection without signal, or playing a calm logic puzzle — each tool stays focused instead of sprawling.",
        },
        {
          time: "LOCAL",
          title: "Native speed, zero cloud dependency.",
          body: "Swift on macOS, WinUI 3 on Windows, Expo on mobile, Godot for games and client-side web code mean instant launches, offline reliability and near-zero serving overhead.",
        },
        {
          time: "SELF-SERVE",
          title: "Global reach without a sales force.",
          body: "Every product is distributed directly through the Mac App Store, iOS App Store, Google Play, Microsoft Store, multilingual search on runlumi.app and local MCP tooling.",
        },
        {
          time: "NARROW",
          title: "Real demand decides what scales.",
          body: "Shipping an app is only the start. Store pull, retention and paid purchases — never slide decks or assumptions — decide which cohorts earn deeper versions and ongoing focus.",
        },
      ],
    },
    stack: {
      label: "02 / ARCHITECTURE",
      title: "Shared foundations. Independent products.",
      scopeNote:
        "Every product line runs on its own platform-native engine or static edge route. There is no mandatory RunLumi account or shared cloud database linking your files across apps.",
      ariaLabel: "How RunLumi software and distribution surfaces fit together",
      assistantMeta: "RUNLUMI STUDIO",
      assistant: {
        name: "RunLumi",
        role: "Local-first · Single-job · Self-serve",
        desc: "A lean engineering studio building offline desktop apps, mobile utilities, developer tools and ad-free games.",
      },
      products: [
        {
          name: "Desktop & Mobile",
          role: "Native",
          desc: "Native Swift for Mac, WinUI 3 for Windows, Expo / React Native for mobile utilities and Godot for offline games.",
        },
        {
          name: "Zero-Backend Web",
          role: "Browser & MCP",
          desc: "Static Cloudflare Workers serving 500 web apps, 30 browser games, 62 developer tools and local MCP servers.",
        },
        {
          name: "Quality & Verification",
          role: "Tooling",
          desc: "Open AI-agent review skills (SkillGuard), local PR verification (Lumi Verify) and first-party privacy-respecting telemetry.",
        },
      ],
      foundationMeta: "ON THIS DEVICE",
      foundationTitle: "Local execution & storage",
      foundation: "Documents, developer captures, app settings and game state run directly on your Mac, PC, phone or browser",
      gatewayMeta: "PRIVACY",
      gatewayTitle: "Respectful defaults",
      gateway: "No account walls · no ads in games · GPC & Do Not Track honoured on web · accurate App Store privacy labels",
      systems: "Distribution channels",
      systemsList: "Mac App Store · iOS App Store · Google Play · Microsoft Store · runlumi.app · Local MCP & CLI",
    },
    productsLabel: "03 / LIVE PRODUCT LINES",
    productsTitle: "Explore what is live across RunLumi.",
    products: [
      {
        index: "01",
        name: "Desktop Software",
        kicker: "MAC & WINDOWS",
        title: "Professional offline Mac tools and native Windows utilities.",
        body: "Mac Foundry is our lead commercial line: focused native Swift tools for consultants, agencies and independent professionals, sold primarily as a straightforward one-time purchase with no cloud lock-in. Alongside it, 16 offline Windows utilities are live on the Microsoft Store.",
        links: [
          { label: "Browse Mac apps", href: "/mac-apps/" },
          { label: "Browse Windows apps", href: "/windows/" },
        ],
        examples: [
          "Redline, LegalBinder, FormMerge & Typecase live",
          "12 more Mac tools in App Review",
          "16 Windows utilities live on Microsoft Store",
          "Native Swift & WinUI 3 AOT",
        ],
        demo: {
          label: "DESKTOP CATALOG",
          status: "LIVE · JAN 2027",
          rows: [
            { key: "MACOS", value: "4 live on Mac App Store", meta: "Redline, FormMerge, LegalBinder, Typecase · 12 in review" },
            { key: "WINDOWS", value: "16 live on Microsoft Store", meta: "File, document, network & system utilities · 1 in certification" },
            { key: "PRICING", value: "One-time Core on Mac", meta: "Built so the tool stays yours without mandatory cloud rent" },
          ],
        },
      },
      {
        index: "02",
        name: "Web Utilities, Dev Tools & Verification",
        kicker: "BROWSER · CLI · MCP",
        title: "Zero-backend tools for everyday tasks and software engineering.",
        body: "500 browser-local utility apps across 51 active languages, 62 local-first developer tools backed by 55 deterministic MCP tools and 7 workflow skills, 10 open AI-agent review skills with the SkillGuard CLI, and Lumi Verify for catching PR test regressions locally.",
        links: [
          { label: "Open Web Apps", href: "/webapps" },
          { label: "Open Dev Tools", href: "/dev-tools/" },
          { label: "Agent Skills", href: "/skills/" },
          { label: "Lumi Verify", href: "/verify/" },
        ],
        examples: [
          "500 client-side web utilities (51 locales)",
          "62 dev tools + 55 local MCP tools",
          "10 open agent-review skills + SkillGuard",
          "Lumi Verify local PR test-regression CLI",
        ],
        demo: {
          label: "WEB & DEVELOPER SURFACES",
          status: "LIVE · JAN 2027",
          rows: [
            { key: "WEB APPS", value: "500 zero-backend utilities", meta: "runlumi.app/webapps · PDF, media, math, converters · 51 locales" },
            { key: "DEV TOOLS", value: "62 browser + 55 MCP tools", meta: "runlumi.app/dev-tools/ · OpenAPI diff, HAR, SQLite, LLM sizing" },
            { key: "QUALITY", value: "10 skills + Lumi Verify", meta: "runlumi.app/skills/ · runlumi.app/verify · local-first CLI" },
          ],
        },
      },
      {
        index: "03",
        name: "Offline Puzzle & Board Games",
        kicker: "MOBILE & BROWSER GAMES",
        title: "Calm, accessible, ad-free games built to work anywhere.",
        body: "Over a hundred offline puzzle, word, card and board games crafted in Godot for iPhone, iPad and Android under Streamentry Puzzles, paired with 30 instant multilingual browser games and a unified Daily Puzzles hub — all completely free of ad clutter.",
        links: [
          { label: "Mobile Games Catalog", href: "/games/" },
          { label: "Play Web Games", href: "/webgames" },
        ],
        examples: [
          "42 live on iOS · 56 live on Google Play",
          "30 instant browser games + 11 daily puzzles",
          "Public Streamable HTTP MCP for web games",
          "Ad-free & offline-first play",
        ],
        demo: {
          label: "GAMES CATALOG",
          status: "LIVE · JAN 2027",
          rows: [
            { key: "MOBILE", value: "42 iOS · 56 Google Play live", meta: "runlumi.app/games/ · 45+ additional titles awaiting App Review" },
            { key: "BROWSER", value: "30 web games · 11 daily puzzles", meta: "runlumi.app/webgames · instant play & shareable challenges" },
            { key: "DESIGN", value: "Zero ads, offline by default", meta: "Accessible typography, clean rules, English & global languages" },
          ],
        },
      },
      {
        index: "04",
        name: "Mobile Everyday & Field Utilities",
        kicker: "IPHONE & ANDROID APPS",
        title: "Practical pocket tools for daily routines and hands-on trades.",
        body: "Offline-first mobile apps built for focused personal workflows and field professionals who work where signal drops — study decks, timers, checklists, expense logs and trade inspection binders that store data locally on the phone.",
        links: [
          { label: "Browse Mobile Apps", href: "/apps/" },
        ],
        examples: [
          "27 live on iOS App Store",
          "4 live on Google Play (more queued)",
          "18 additional apps in App Review",
          "Free-first offline utilities",
        ],
        demo: {
          label: "MOBILE UTILITIES",
          status: "LIVE · JAN 2027",
          rows: [
            { key: "IOS", value: "27 live on App Store", meta: "runlumi.app/apps/ · household & pro-vertical field utilities" },
            { key: "ANDROID", value: "4 live on Google Play", meta: "DeskBreak, Flipdeck, IEPBinder, Spendbook · rollout ongoing" },
            { key: "PRIVACY", value: "Local device storage", meta: "Published App Privacy labels matching actual build behaviour" },
          ],
        },
      },
    ],
    context: {
      label: "04 / GLOBAL DISTRIBUTION, LOCAL EXECUTION",
      title: "Built in Singapore and Vietnam. Made to run anywhere.",
      body: "We build lightweight software that launches fast on modest laptops, phones and mobile browsers across dozens of languages — keeping your data on your device instead of routing simple jobs through a remote server.",
      ariaLabel: "RunLumi runs locally across macOS, Windows, iOS, Android, Browser, CLI and MCP",
      inputs: ["macOS", "Windows", "iOS", "Android", "Browser", "CLI", "MCP"],
      center: "Runs on your device",
      outputs: ["Fast", "Private", "Offline"],
      proofTitle: "We separate shipped releases from experiments.",
      proofBody:
        "Every live count on this page reflects real published builds, and early prototypes are clearly labelled as prototypes — never marketed as finished products.",
    },
    trust: {
      label: "05 / PRINCIPLES WE BUILD TO",
      title: "Software that respects your device and your attention.",
      items: [
        {
          title: "Local-first by default",
          body: "Files, developer captures, notes and game boards stay on your computer or phone whenever the job does not need a server.",
        },
        {
          title: "Honest pricing, no dark patterns",
          body: "Straightforward one-time purchases for pro Mac tools, free-first utilities and ad-free games without surprise subscription traps.",
        },
        {
          title: "Transparent privacy",
          body: "Public browser properties honour Global Privacy Control and Do Not Track. Store privacy labels reflect what the build actually sends.",
        },
        {
          title: "Evidence over hype",
          body: "We ship automated-test-verified releases, measure real usage honestly and pause experiments that do not earn sustained demand.",
        },
      ],
    },
    teams: {
      label: "06 / RESEARCH & STANDALONE TOOLS",
      title: "Early prototypes and earlier Lumi web tools.",
      body: "Alongside our core software and game foundries, we maintain standalone utilities and explore bounded R&D prototypes. Each stays independent from our offline app catalog.",
      ariaLabel: "Research prototypes and standalone Lumi products",
      products: [
        {
          name: "RunLumi Desktop",
          role: "R&D Prototype",
          desc: "Early macOS exploration for local, opt-in work memory and reviewed billable-time recovery (runlumi-core). Not yet released.",
          href: "#contact",
          cta: "Ask about early testing",
        },
        {
          name: "Lumi Sign & Payslip",
          role: "Standalone Web",
          desc: "Focused browser tools for PDF e-signing (sign.runlumi.app) and browser-local Vietnamese payslip printing (phieuluong.runlumi.app).",
          href: "https://sign.runlumi.app",
          cta: "Open Lumi Sign",
        },
        {
          name: "Lumi Company Suite",
          role: "Separate Products",
          desc: "Separate company tools — Lumi AI Workspace, Lumi BI and Lumi Agents — kept distinct from our personal offline software.",
          href: "https://workspace.runlumi.app",
          cta: "Visit Lumi Workspace",
        },
      ],
    },
    existing: {
      label: "07 / WHERE TO START",
      title: "Jump straight to the surface you need.",
      body: "Everything we publish on runlumi.app is self-serve and ready to inspect directly.",
      steps: [
        {
          n: "01",
          t: "Native desktop apps",
          d: "Browse professional one-time-purchase Mac apps at /mac-apps/ or offline Windows utilities at /windows.",
        },
        {
          n: "02",
          t: "Zero-backend web & developer tools",
          d: "Use 500 browser utilities at /webapps, 62 developer tools at /dev-tools/, 10 open agent skills at /skills/ or Lumi Verify at /verify.",
        },
        {
          n: "03",
          t: "Ad-free offline games",
          d: "Explore mobile puzzle and board games at /games/ or play 30 instant browser games at /webgames.",
        },
        {
          n: "04",
          t: "Mobile utilities & direct feedback",
          d: "Explore iPhone and Android utilities at /apps/, or email us to report a bug, suggest a Mac workflow or request a test build.",
        },
      ],
    },
    blog: {
      label: "THE LUMI JOURNAL",
      title: "Notes on local-first software, verification and practical AI.",
      body: "Writing from our engineering work on keeping evidence beside answers, verifying AI-assisted code and building durable tools people control.",
      cta: "Read the journal",
    },
    cta: {
      label: "GET IN TOUCH",
      title: "Using a RunLumi tool, or want to test a Mac app?",
      body: "We read every bug report, product suggestion and early-buyer note. Tell us which product you are using — or which narrow, repetitive desktop job still takes too long.",
      primary: "Email Lumi",
      secondary: company.email,
    },
    footer: {
      line: "Offline-first software, developer tools and ad-free games.",
      rights: "© 2027 Cloudjet Solutions Pte. Ltd.",
    },
  },

  vi: {
    lang: "vi",
    path: "/vi",
    switchPath: "/",
    switchLabel: "EN",
    meta: {
      title: "RunLumi — Phần mềm chạy trên máy, công cụ lập trình & trò chơi",
      description:
        "RunLumi xây dựng phần mềm chuyên biệt chạy ngay trên máy, công cụ cho lập trình viên và trò chơi không quảng cáo trên Mac, Windows, iPhone, Android và trình duyệt.",
    },
    nav: {
      catalog: "Sản phẩm",
      how: "Cách làm",
      stack: "Kiến trúc",
      trust: "Nguyên tắc",
      blog: "Góc nhìn",
      contact: "Liên hệ",
    },
    mail: {
      subject: "Trao đổi với RunLumi",
      body: "Chào Lumi,\n\nSản phẩm hoặc quy trình tôi muốn trao đổi:\nThiết bị và hệ điều hành:\nNội dung cần hỗ trợ hoặc góp ý:\n",
    },
    hero: {
      eyebrow: "RUNLUMI · XƯỞNG PHẦN MỀM CHẠY TRÊN MÁY",
      titleA: "Phần mềm gọn gàng,",
      titleB: "nằm trọn trên máy bạn.",
      body: "RunLumi xây dựng các ứng dụng máy tính chạy ngay trên máy, tiện ích trình duyệt không máy chủ, công cụ cho lập trình viên và trò chơi giải đố không quảng cáo. Mỗi sản phẩm giải quyết trọn vẹn một việc — không bắt tạo tài khoản, không phụ thuộc đám mây, không gói thuê bao thừa thãi.",
      primary: "Khám phá danh mục",
      secondary: "Xem ứng dụng Mac",
      secondaryHref: "/mac-apps/",
      note: "Phát triển bởi Cloudjet Solutions Pte. Ltd. Ứng dụng gốc trên kho Apple, Google, Microsoft cùng các công cụ chạy thẳng trên trình duyệt.",
      example: {
        label: "CÁC DÒNG SẢN PHẨM TRÊN RUNLUMI.APP",
        code: "01 / 2027",
        brand: "Danh mục RunLumi",
        tag: "Đang hoạt động",
        query: "“Mỗi công cụ làm tốt một việc. Xử lý trên máy bạn, phát hành toàn cầu.”",
        divider: "SẢN PHẨM ĐÃ PHÁT HÀNH",
        dock: "Xem toàn bộ danh mục sản phẩm",
        caption: "Ứng dụng gốc máy tính & di động · web không máy chủ · MCP & CLI",
      },
      systemLabel: "Các dòng sản phẩm đang hoạt động của RunLumi tính đến tháng 1/2027",
      systemItems: [
        {
          n: "01",
          role: "Máy tính",
          name: "Ứng dụng Mac & Windows",
          detail: "4 bản trên Mac App Store · 16 bản trên Microsoft Store",
          href: "/mac-apps/",
        },
        {
          n: "02",
          role: "Web & CLI",
          name: "Công cụ Web, Lập trình & Kỹ năng AI",
          detail: "500 tiện ích web · 62 công cụ dev · 55 MCP · 10 kỹ năng",
          href: "/webapps",
        },
        {
          n: "03",
          role: "Trò chơi",
          name: "Trò chơi ngoại tuyến không quảng cáo",
          detail: "42 bản iOS · 56 bản Google Play · 30 trò chơi web",
          href: "/games/",
        },
        {
          n: "04",
          role: "Di động",
          name: "Tiện ích iPhone & Android",
          detail: "27 bản trên iOS App Store · 4 bản trên Google Play",
          href: "/apps/",
        },
      ],
      systemFoot: "Ưu tiên chạy trực tiếp trên thiết bị. Tệp tin nằm trên máy bạn.",
    },
    thesis: {
      label: "ĐỊNH HƯỚNG 2027",
      title: "Những công cụ thiết yếu không nên bắt bạn phải đăng nhập đám mây hay trả phí hằng tháng.",
      body: "Kỹ thuật phần mềm hiện đại cho phép một đội ngũ tinh gọn tạo ra các công cụ gọn nhẹ, chạy gốc trên thiết bị và phân phối trực tiếp ra toàn cầu. Thay vì làm thêm phần mềm bọc đám mây nặng nề, chúng tôi tập trung vào công cụ chuyên biệt chạy ngoại tuyến và trò chơi không quảng cáo, để nhu cầu sử dụng thực tế quyết định hướng mở rộng.",
    },
    day: {
      label: "01 / CÁCH CHÚNG TÔI XÂY DỰNG & CHỌN LỌC",
      title: "Phát hành sản phẩm thật. Đo nhu cầu thật. Tập trung vào thứ được dùng.",
      body: "Chúng tôi xây dựng trên các nền tảng gốc dùng chung, phát hành trực tiếp qua kho ứng dụng và tìm kiếm tự nhiên, rồi chỉ đầu tư sâu vào những dòng sản phẩm có người dùng thực sự quay lại.",
      moments: [
        {
          time: "MỘT VIỆC",
          title: "Giải quyết trọn vẹn một đầu việc cụ thể.",
          body: "Che thông tin nhạy cảm trên PDF ở máy Mac, so sánh tài liệu OpenAPI ngay trên máy, ghi nhật ký công việc ngoài hiện trường không cần mạng, hay chơi một ván cờ gọn gàng — mỗi ứng dụng giữ phạm vi rõ ràng.",
        },
        {
          time: "TRÊN MÁY",
          title: "Tốc độ gốc, không phụ thuộc máy chủ.",
          body: "Swift trên macOS, WinUI 3 trên Windows, Expo trên di động, Godot cho trò chơi và mã chạy hoàn toàn trên trình duyệt giúp mở tức thì, dùng được khi mất mạng và giảm tối đa chi phí vận hành.",
        },
        {
          time: "TỰ PHỤC VỤ",
          title: "Phân phối toàn cầu không cần đội ngũ bán hàng.",
          body: "Mọi sản phẩm đến tay người dùng trực tiếp qua Mac App Store, iOS App Store, Google Play, Microsoft Store, tìm kiếm đa ngôn ngữ trên runlumi.app và công cụ MCP chạy trên máy.",
        },
        {
          time: "CHỌN LỌC",
          title: "Nhu cầu thực tế quyết định điều gì được phát triển tiếp.",
          body: "Đưa sản phẩm lên kho chỉ là bước đầu. Lượt tìm kiếm tự nhiên, tỷ lệ quay lại và đơn mua thực tế — không phải bản trình chiếu — quyết định nhóm sản phẩm nào được đầu tư tiếp.",
        },
      ],
    },
    stack: {
      label: "02 / KIẾN TRÚC",
      title: "Nền tảng dùng chung. Sản phẩm độc lập.",
      scopeNote:
        "Mỗi dòng sản phẩm chạy trên nền tảng gốc riêng hoặc trang tĩnh trên hạ tầng biên. Không có tài khoản bắt buộc hay cơ sở dữ liệu đám mây gom chung dữ liệu giữa các ứng dụng.",
      ariaLabel: "Cách các dòng sản phẩm và kênh phân phối RunLumi kết nối",
      assistantMeta: "XƯỞNG PHẦN MỀM RUNLUMI",
      assistant: {
        name: "RunLumi",
        role: "Chạy trên máy · Chuyên biệt · Tự phục vụ",
        desc: "Đội ngũ kỹ thuật tinh gọn xây dựng ứng dụng máy tính ngoại tuyến, tiện ích di động, công cụ lập trình và trò chơi không quảng cáo.",
      },
      products: [
        {
          name: "Máy tính & Di động",
          role: "Ứng dụng gốc",
          desc: "Swift cho Mac, WinUI 3 cho Windows, Expo / React Native cho tiện ích di động và Godot cho trò chơi ngoại tuyến.",
        },
        {
          name: "Web không máy chủ",
          role: "Trình duyệt & MCP",
          desc: "Cloudflare Workers tĩnh phục vụ 500 tiện ích web, 30 trò chơi trình duyệt, 62 công cụ lập trình và máy chủ MCP cục bộ.",
        },
        {
          name: "Kiểm định & Chất lượng",
          role: "Công cụ kỹ thuật",
          desc: "Bộ kỹ năng kiểm tra cho AI agent (SkillGuard), kiểm thử hồi quy PR cục bộ (Lumi Verify) và đo lường ẩn danh tôn trọng quyền riêng tư.",
        },
      ],
      foundationMeta: "TRÊN THIẾT BỊ",
      foundationTitle: "Xử lý & lưu trữ cục bộ",
      foundation: "Tài liệu, bản ghi kỹ thuật, cài đặt ứng dụng và tiến trình trò chơi chạy trực tiếp trên Mac, PC, điện thoại hoặc trình duyệt của bạn",
      gatewayMeta: "QUYỀN RIÊNG TƯ",
      gatewayTitle: "Mặc định tôn trọng người dùng",
      gateway: "Không bắt buộc tài khoản · không quảng cáo trong trò chơi · tuân thủ GPC & Do Not Track · nhãn quyền riêng tư đúng thực tế",
      systems: "Kênh phát hành",
      systemsList: "Mac App Store · iOS App Store · Google Play · Microsoft Store · runlumi.app · MCP & CLI cục bộ",
    },
    productsLabel: "03 / CÁC DÒNG SẢN PHẨM ĐANG HOẠT ĐỘNG",
    productsTitle: "Khám phá những gì đã có mặt trên RunLumi.",
    products: [
      {
        index: "01",
        name: "Phần mềm Máy tính",
        kicker: "MAC & WINDOWS",
        title: "Công cụ Mac chuyên nghiệp mua một lần và tiện ích Windows chạy gốc.",
        body: "Mac Foundry là mũi nhọn thương mại chính: các ứng dụng Swift gọn gàng cho chuyên gia độc lập, agency và nhóm nhỏ — mua một lần rõ ràng, không khóa dữ liệu lên đám mây. Song song đó, 16 tiện ích Windows ngoại tuyến đã có mặt trên Microsoft Store.",
        links: [
          { label: "Xem ứng dụng Mac", href: "/mac-apps/" },
          { label: "Xem ứng dụng Windows", href: "/windows/" },
        ],
        examples: [
          "Redline, LegalBinder, FormMerge & Typecase đã phát hành",
          "12 ứng dụng Mac khác đang chờ duyệt",
          "16 tiện ích Windows trên Microsoft Store",
          "Mã gốc Swift & WinUI 3 AOT",
        ],
        demo: {
          label: "DANH MỤC MÁY TÍNH",
          status: "ĐANG HOẠT ĐỘNG · 01/2027",
          rows: [
            { key: "MACOS", value: "4 bản trên Mac App Store", meta: "Redline, FormMerge, LegalBinder, Typecase · 12 bản đang duyệt" },
            { key: "WINDOWS", value: "16 bản trên Microsoft Store", meta: "Tiện ích tệp, tài liệu, mạng & hệ thống · 1 bản đang kiểm định" },
            { key: "MÔ HÌNH", value: "Mua một lần cho bản Core trên Mac", meta: "Chạy độc lập trên máy, không ép thuê bao đám mây" },
          ],
        },
      },
      {
        index: "02",
        name: "Tiện ích Web, Công cụ Lập trình & Kiểm định",
        kicker: "TRÌNH DUYỆT · CLI · MCP",
        title: "Công cụ không máy chủ cho công việc hằng ngày và kỹ thuật phần mềm.",
        body: "500 tiện ích chạy thẳng trên trình duyệt với 51 ngôn ngữ, 62 công cụ lập trình cục bộ kèm 55 công cụ MCP và 7 kỹ năng quy trình, 10 kỹ năng rà soát cho AI agent cùng SkillGuard CLI, và Lumi Verify giúp phát hiện lỗi kiểm thử PR ngay trên máy.",
        links: [
          { label: "Mở Tiện ích Web", href: "/webapps" },
          { label: "Mở Công cụ Dev", href: "/dev-tools/" },
          { label: "Kỹ năng Agent", href: "/skills/" },
          { label: "Lumi Verify", href: "/verify/" },
        ],
        examples: [
          "500 tiện ích chạy trên trình duyệt (51 ngôn ngữ)",
          "62 công cụ lập trình + 55 công cụ MCP cục bộ",
          "10 kỹ năng rà soát AI agent + SkillGuard",
          "Lumi Verify kiểm định kiểm thử PR cục bộ",
        ],
        demo: {
          label: "WEB & CÔNG CỤ LẬP TRÌNH",
          status: "ĐANG HOẠT ĐỘNG · 01/2027",
          rows: [
            { key: "WEB APPS", value: "500 tiện ích không máy chủ", meta: "runlumi.app/webapps · PDF, media, chuyển đổi, tính toán · 51 ngôn ngữ" },
            { key: "DEV TOOLS", value: "62 công cụ web + 55 MCP", meta: "runlumi.app/dev-tools/ · so sánh OpenAPI, HAR, SQLite, tính RAM LLM" },
            { key: "CHẤT LƯỢNG", value: "10 kỹ năng + Lumi Verify", meta: "runlumi.app/skills/ · runlumi.app/verify · chạy CLI trên máy" },
          ],
        },
      },
      {
        index: "03",
        name: "Trò chơi Giải đố & Bàn cờ Ngoại tuyến",
        kicker: "TRÒ CHƠI DI ĐỘNG & WEB",
        title: "Trò chơi không quảng cáo, dễ tiếp cận, chơi được khi không có mạng.",
        body: "Hơn một trăm trò chơi giải đố, chữ, bài và bàn cờ xây dựng bằng Godot cho iPhone, iPad và Android (Streamentry Puzzles), cùng 30 trò chơi trình duyệt mở ngay kèm câu đố hằng ngày. Các trò chơi được phát hành bằng tiếng Anh và nhiều ngôn ngữ quốc tế (không hỗ trợ tiếng Việt).",
        links: [
          { label: "Danh mục Trò chơi di động", href: "/games/" },
          { label: "Chơi Trò chơi web", href: "/webgames" },
        ],
        examples: [
          "42 bản trên iOS · 56 bản trên Google Play",
          "30 trò chơi trình duyệt + 11 câu đố hằng ngày",
          "Hỗ trợ MCP công khai cho trò chơi web",
          "Không quảng cáo · phát hành bằng tiếng Anh & ngôn ngữ quốc tế",
        ],
        demo: {
          label: "DANH MỤC TRÒ CHƠI",
          status: "ĐANG HOẠT ĐỘNG · 01/2027",
          rows: [
            { key: "DI ĐỘNG", value: "42 iOS · 56 Google Play", meta: "runlumi.app/games/ · hơn 45 trò chơi khác đang chờ duyệt" },
            { key: "TRÌNH DUYỆT", value: "30 trò chơi web · 11 câu đố ngày", meta: "runlumi.app/webgames · mở chơi ngay & gửi thử thách qua liên kết" },
            { key: "TRẢI NGHIỆM", value: "Không quảng cáo, chạy ngoại tuyến", meta: "Bố cục rõ ràng · tiếng Anh và các ngôn ngữ quốc tế" },
          ],
        },
      },
      {
        index: "04",
        name: "Tiện ích Di động Hằng ngày & Hiện trường",
        kicker: "ỨNG DỤNG IPHONE & ANDROID",
        title: "Công cụ bỏ túi gọn nhẹ cho việc cá nhân và công việc hiện trường.",
        body: "Ứng dụng di động chạy ngoại tuyến cho thói quen hằng ngày và người làm kỹ thuật hiện trường ở nơi sóng yếu — thẻ ghi nhớ, bộ đếm, danh mục kiểm tra, sổ chi tiêu và nhật ký kiểm định lưu trữ trực tiếp trên điện thoại.",
        links: [
          { label: "Xem ứng dụng di động", href: "/apps/" },
        ],
        examples: [
          "27 bản đã phát hành trên iOS App Store",
          "4 bản trên Google Play (đang tiếp tục phát hành)",
          "18 ứng dụng khác đang chờ duyệt",
          "Tiện ích ngoại tuyến miễn phí khởi đầu",
        ],
        demo: {
          label: "TIỆN ÍCH DI ĐỘNG",
          status: "ĐANG HOẠT ĐỘNG · 01/2027",
          rows: [
            { key: "IOS", value: "27 bản trên App Store", meta: "runlumi.app/apps/ · tiện ích cá nhân & kỹ thuật hiện trường" },
            { key: "ANDROID", value: "4 bản trên Google Play", meta: "DeskBreak, Flipdeck, IEPBinder, Spendbook · đang mở rộng dần" },
            { key: "RIÊNG TƯ", value: "Lưu trữ trên điện thoại", meta: "Nhãn quyền riêng tư công bố khớp với hành vi thực tế của ứng dụng" },
          ],
        },
      },
    ],
    context: {
      label: "04 / PHÂN PHỐI TOÀN CẦU, CHẠY NGAY TRÊN MÁY",
      title: "Xây dựng từ Singapore và Việt Nam. Dùng mượt ở bất cứ đâu.",
      body: "Chúng tôi làm phần mềm nhẹ để mở nhanh trên laptop phổ thông, điện thoại và trình duyệt di động ở hàng chục ngôn ngữ — giữ dữ liệu ngay trên máy người dùng thay vì đẩy việc đơn giản lên máy chủ từ xa.",
      ariaLabel: "RunLumi chạy cục bộ trên macOS, Windows, iOS, Android, trình duyệt, CLI và MCP",
      inputs: ["macOS", "Windows", "iOS", "Android", "Trình duyệt", "CLI", "MCP"],
      center: "Chạy ngay trên máy bạn",
      outputs: ["Nhanh", "Riêng tư", "Ngoại tuyến"],
      proofTitle: "Tách bạch rõ sản phẩm đã phát hành với bản thử nghiệm.",
      proofBody:
        "Mọi số liệu trên trang đều đối chiếu từ các bản phát hành thực tế; sản phẩm đang ở giai đoạn thử nghiệm luôn được ghi rõ, không quảng bá như bản hoàn chỉnh.",
    },
    trust: {
      label: "05 / NGUYÊN TẮC XÂY DỰNG",
      title: "Phần mềm tôn trọng thiết bị và sự tập trung của bạn.",
      items: [
        {
          title: "Mặc định chạy trên máy",
          body: "Tài liệu, bản ghi kỹ thuật, ghi chú và bàn chơi nằm ngay trên máy tính hoặc điện thoại khi công việc không cần máy chủ.",
        },
        {
          title: "Giá rõ ràng, không gài bẫy",
          body: "Mua một lần minh bạch cho công cụ Mac chuyên nghiệp, tiện ích miễn phí khởi đầu và trò chơi không quảng cáo.",
        },
        {
          title: "Quyền riêng tư minh bạch",
          body: "Các trang web công khai tôn trọng Global Privacy Control và Do Not Track. Nhãn quyền riêng tư phản ánh đúng dữ liệu ứng dụng gửi đi.",
        },
        {
          title: "Bằng chứng hơn lời hứa",
          body: "Chúng tôi chỉ phát hành bản vượt qua kiểm thử tự động, đo lường trung thực và dừng các hướng thử không tạo được nhu cầu thực.",
        },
      ],
    },
    teams: {
      label: "06 / NGHIÊN CỨU & CÔNG CỤ ĐỘC LẬP",
      title: "Bản thử nghiệm sớm và các công cụ web độc lập của Lumi.",
      body: "Bên cạnh các xưởng phần mềm và trò chơi cốt lõi, chúng tôi duy trì một số tiện ích độc lập và nghiên cứu sản phẩm chạy trên máy có giới hạn phạm vi.",
      ariaLabel: "Bản thử nghiệm và các sản phẩm độc lập khác của Lumi",
      products: [
        {
          name: "RunLumi Desktop",
          role: "Thử nghiệm R&D",
          desc: "Hướng nghiên cứu sớm trên macOS về bộ nhớ công việc cục bộ do người dùng bật và hỗ trợ rà soát giờ làm tính phí (runlumi-core). Chưa phát hành.",
          href: "#contact",
          cta: "Hỏi về bản thử nghiệm",
        },
        {
          name: "Lumi Sign & Phiếu lương",
          role: "Công cụ web độc lập",
          desc: "Công cụ trình duyệt cho ký tài liệu PDF (sign.runlumi.app) và tạo phiếu lương chạy trên trình duyệt (phieuluong.runlumi.app).",
          href: "https://sign.runlumi.app",
          cta: "Mở Lumi Sign",
        },
        {
          name: "Bộ công cụ Doanh nghiệp",
          role: "Sản phẩm tách biệt",
          desc: "Các sản phẩm dành cho doanh nghiệp — Lumi AI Workspace, Lumi BI và Lumi Agents — vận hành độc lập với danh mục ứng dụng ngoại tuyến.",
          href: "https://workspace.runlumi.app",
          cta: "Xem Lumi Workspace",
        },
      ],
    },
    existing: {
      label: "07 / BẮT ĐẦU TỪ ĐÂU",
      title: "Đi thẳng tới danh mục bạn cần.",
      body: "Mọi sản phẩm trên runlumi.app đều mở sẵn để bạn dùng thử hoặc kiểm tra trực tiếp.",
      steps: [
        {
          n: "01",
          t: "Ứng dụng gốc cho máy tính",
          d: "Xem công cụ Mac mua một lần tại /mac-apps/ hoặc tiện ích Windows ngoại tuyến tại /windows.",
        },
        {
          n: "02",
          t: "Công cụ web & lập trình không máy chủ",
          d: "Dùng 500 tiện ích trình duyệt tại /webapps, 62 công cụ lập trình tại /dev-tools/, 10 kỹ năng AI agent tại /skills/ hoặc Lumi Verify tại /verify.",
        },
        {
          n: "03",
          t: "Trò chơi ngoại tuyến không quảng cáo",
          d: "Xem danh mục trò chơi di động tại /games/ hoặc chơi ngay 30 trò chơi trình duyệt tại /webgames.",
        },
        {
          n: "04",
          t: "Tiện ích di động & góp ý trực tiếp",
          d: "Xem ứng dụng iPhone và Android tại /apps/, hoặc gửi email cho chúng tôi để báo lỗi, góp ý tính năng hoặc thử bản Mac.",
        },
      ],
    },
    blog: {
      label: "GÓC NHÌN LUMI",
      title: "Ghi chép về phần mềm chạy trên máy, kiểm định và AI thực tế.",
      body: "Bài viết từ quá trình xây dựng sản phẩm về đặt bằng chứng cạnh câu trả lời, kiểm định mã nguồn do AI hỗ trợ và tạo công cụ bền bỉ cho người dùng.",
      cta: "Đọc các bài viết",
    },
    cta: {
      label: "LIÊN HỆ",
      title: "Bạn đang dùng sản phẩm RunLumi, hay muốn thử công cụ Mac?",
      body: "Chúng tôi đọc mọi báo lỗi, góp ý tính năng và trao đổi từ người dùng. Hãy cho chúng tôi biết bạn đang dùng sản phẩm nào — hoặc đầu việc lặp lại nào trên máy tính vẫn đang làm bạn mất thời gian.",
      primary: "Gửi email cho Lumi",
      secondary: company.email,
    },
    footer: {
      line: "Phần mềm chạy trên máy, công cụ lập trình và trò chơi không quảng cáo.",
      rights: "© 2027 Cloudjet Solutions Pte. Ltd.",
    },
  },
} as const;
