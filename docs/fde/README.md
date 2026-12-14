# FDE page and triage-call booking

`/fde` and `/vi/fde` explain Lumi's forward-deployed engineering (FDE) service
and let a business book a 30-minute triage call. `/fde/clients` lists the
organisations Cloudjet Solutions (the company behind Lumi) has worked with.
The page sells one outcome: AI applied to a costly business workflow, with value measured before anyone scales it. The owner-confirmed [FDE strategy](STRATEGY.md) governs customer selection: established owner-led businesses without independent AI deployment capability (no dedicated IT team preferred, not required), direct CEO approval, a meaningful budget and usable digital records. Industrial distribution and freight forwarding are initial discovery cohorts; quote-to-order, procurement and reconciliation are competing workflow hypotheses. See [field playbook](FIELD-PLAYBOOK.md) and [process discovery policy](PROCESS-DISCOVERY.md). Revenue, margin and quality matter alongside time and cost. Copy (`src/data/fde.ts`,
`src/data/fde-form.ts`) comes from the "Lumi FDE / Kỹ thuật gắn với kết quả"
customer deck (11.2026). The "How we work" principles are written for
customers; the industry background behind them is in "Market insight"
below and is deliberately not on the page.

## Conversion choices (2026-11-30)

- **Qualification:** owners and operations leaders who need an engineering partner to own an AI deployment; one costly workflow, usable software/data and a decision-maker who can approve. Prioritize industrial distribution and test quote-to-order against procurement, reconciliation and freight-forwarding workflows. Keep booking friction low; qualify budget, sponsor, independent AI delivery capability and workflow in the call. No-IT is a preference, not an eligibility condition. Public copy emphasizes the business outcome and welcomes existing IT/ERP teams; it must not present the internal staffing preference as a restriction.

- **Ways to start:** AI assessment (1–2 weeks) → deployment sprint (4 weeks)
  → run and scale (monthly). Each has a fixed scope and price agreed in
  writing; no prices are published (the CRM's `lumi-solution` offer has no
  list price). Publish prices only after the owner sets them.
- **Objections answered on the page:** FAQ on cost of the call, replacing
  software, data, AI mistakes and time to results; trust points include
  testing on real cases before launch (evals) and no lock-in to one AI model.
- **Booking form (owner spec 2026-12-01; calendar removed 2026-12-03):**
  the form no longer offers times. The owner decided the CRM team agrees the
  time with the person by phone or Zalo ("phần lịch sẽ do đội quản lý CRM
  làm, không phải logic form"); see "What happens when someone requests a
  call". Six required answers remain: company, work email, Vietnamese phone/Zalo, the most effortful repetitive
  task (15–800 characters, no links; lowered from 40 on 2026-12-03, see [ADS-DIAGNOSIS-2026-12-03.md](ADS-DIAGNOSIS-2026-12-03.md)), staff expected to use AI and the rough
  monthly AI budget (both non-binding estimates, labelled so on the form),
  plus consent. The budget and headcount help the team prioritise; they are
  not Lumi prices and never decide on their own. This supersedes the earlier
  "qualify budget in the call" choice: the call still verifies budget,
  sponsor and capability. A phone-only "Book" bar hides while the hero button
  or the form is on screen.
- **Spam control kept light (team decision 2026-12-01):** traffic is low, so
  per-IP limits, a honeypot and the rules below are enough. Manual approval in
  the CRM before the invitation was added on 2026-12-02 (see "What happens when
  someone books"); nothing is emailed before it. Not built from the spec, on
  purpose: email confirmation before the slot is held, Turnstile, signed form timestamps,
  disposable-email and MX checks, a 20-a-day cap and Google Calendar busy
  times. Revisit if abuse or slot clashes actually appear.
- Market research on FDE acquisitions informed the positioning but is not
  published: AGENTS.md forbids naming competitors without a published
  benchmark.
- **Customer-copy rule:** the page speaks only to the buyer's outcome. No
  industry trends, startup statistics, investor or podcast references,
  internal metaphors ("gravel road") or jargon ("triage call"); the one
  acronym, FDE, is explained where it first matters. Provenance (where the
  client list or images come from) lives in this file and the data files,
  not on the page.

## SEO and GEO (2026-11-30)

- **Target:** "FDE / forward-deployed AI engineers" and "triển khai AI" for
  established businesses in Vietnam needing an AI deployment partner
  (docs/fde/STRATEGY.md); Southeast Asia is a later expansion, not a current
  claim. Never claim "top", "best" or
  "#1"; rank by being the clearest, most quotable answer.
- **On the page:** keyword titles and descriptions per locale; an
  answer-first "What is FDE?" as the first FAQ; area served stated in plain
  words; company identity (Singapore entity, HCMC office, tax ID) next to the
  form.
- **Structured data** (`FdeSchema.astro`): Organization, Service (area
  served Vietnam only; offer catalog without prices),
  WebPage, BreadcrumbList and FAQPage built from the visible FAQ, so the
  markup never says more than the page.
- **Share images:** `public/fde/og-en.jpg`, `og-vi.jpg` (1600×900),
  typography and a five-boxes-to-one-approval diagram on navy, rendered with
  `sharp` from SVG. No photographs or generated imagery.
- **AI answer engines:** `public/llms.txt` and `llms-full.txt` describe Lumi
  FDE. Cloudflare AI Crawl Control for runlumi.app allows search, training
  and agent crawlers (changed by the owner on 2026-11-30), so the live
  robots.txt is this repository's `Allow: /`.
- **Speed:** the pages carry no photographs; every visual is HTML and CSS.
  Stylesheets are inlined into each page (`build.inlineStylesheets:
  "always"` in `astro.config.mjs`), which removes the render-blocking CSS
  request that held the Vietnamese mobile LCP (about 60 KB of CSS, about
  25 KB gzipped in the document). Google Analytics loads after the page is
  idle on FDE pages (`deferAnalytics`). The form makes no request until it is submitted (the open-time picker that loaded `/api/fde/availability` was removed on 2026-12-03). Lighthouse on production (2026-12-01, three mobile runs per page): performance 96–100 on
  mobile (median 97–98 on `/fde` and `/vi/fde`, 99–100 on the clients pages) and 99–100 on desktop; 100
  for accessibility, best practices and SEO; CLS 0. Run-to-run spread comes from Lighthouse's simulated
  slow 4G: observed server response is 65–120 ms, and blocking Cloudflare's injected Web Analytics
  beacon or `/.webmcp/bridge.js` made no measurable difference.

## Motion and the design pass (2026-12-01)

The page was reviewed with tasteskill's `design-taste-frontend` checks (copy lint, the
consistency checker, the finish gate) inside DESIGN.md's contract, which wins where they
differ. The rule kept from it: nothing moves just because the page scrolled, except the
one moment in its own section. Every illustrative workflow carries a small
"Illustration / Example" (Minh họa / Ví dụ) tag, uses transform and opacity only, and shows its
final state with reduced motion or without JavaScript (`src/scripts/fde-client.ts`):

- **Agent run (hero, `AgentRun.astro`):** one request for quotation (RFQ-1042) moves
  through read → extract → `erp.find_item` → confidence against the agreed bar → draft
  quote waiting for the sales team's approval → log; then RFQ-1043, below the margin floor,
  goes to a person. IDs, items and names ("Lan") are fictional; "41 s vs about 25 minutes
  by hand" is illustrative. It plays once on load when it is on the first screen (the
  hero's entrance); further down (phones) it rests complete with a Play button, then Replay.
- **Ways to start (`#how`), the page's one moment:** `pinned-chapters` from tasteskill's MIT
  kit, copied unmodified to `public/assets/moments/` (loader, `lib.js`, the moment's JS and
  CSS, LICENSE); `fde.css` maps its tokens to Lumi tokens. From 1024px on a screen 640px or
  taller the section holds for one screen of native scroll while the three steps open in
  turn beside one frame showing each step's draft deliverable (an assessment sheet, the
  four-week sprint, a month-3 review; illustrative, tagged "Example"). On phones, tablets,
  short screens and with reduced motion it is static rows. Its stylesheet loads with the
  page so nothing shifts when the module mounts.
- **Hand-off diagram (`HandoffDiagram.astro`):** "One quote, five hand-offs": the manual
  path a quotation takes today (email, Excel, ERP, Zalo, email) as an ordered list, then
  what changes with AI. Plain HTML, readable by screen readers and search engines.
- **Evals grid (trust section, `EvalsGrid.astro`):** 100 past cases tested before launch
  against the go-live bar; illustrative split 96/4/0. Still: it reads at a glance.
- **Savings bars:** minutes per case today and with AI, driven by the calculator inputs.

Other rules from the pass: the h1 is the largest type and every h2 shares one size; body
copy, caveats and hints are in ink (7:1), slate only for labels and notes; section labels
over headings and numbers on unordered lists were removed; the savings, FAQ, playbook,
trust and booking splits share one 5/7 column line; keyboard focus scrolls at once
(`initFocusScroll`) while clicked anchors keep the smooth scroll; the phone booking bar
also hides over the footer. Gate result and open findings: PR description of 2026-12-01.

## Market insight (internal, not for the page)

Background for positioning and sales conversations. It stays out of the
customer copy: a business owner cares about hours and cost saved, not about
how US startups organise. Public sources only, because this repository is
public. Keep confidential strategy (deal research, target accounts, pricing
plans) in a private workspace, not here.

- **Source:** "The FDE Playbook for AI Startups" with Bob McGrew (early
  Palantir executive, former OpenAI Chief Research Officer), Y Combinator
  Lightcone podcast:
  https://www.ycombinator.com/library/Mt-the-fde-playbook-for-ai-startups-with-bob-mcgrew
- **Trend:** in that episode the host says over 100 YC startups were hiring
  for "forward deployed engineer" roles, up from about zero three years
  earlier. FDE has become the dominant way AI-agent startups organise.
- **What an FDE does:** sits with the customer and fills the gap between what
  the product does and what the customer needs. Field work is a "gravel road";
  the product team turns what repeats into a "paved road" for the next
  customers. That second step is what keeps the model from becoming consulting.
- **Principles we adopted:**
  - pick one of leadership's top priorities, or the change won't last;
  - a domain person who sees what's broken, paired with an engineer who
    prototypes fast;
  - demo on real data on a date set in advance, then roll out;
  - sell an outcome, not an installation;
  - measure the value of the outcome and the product leverage, so the cost
    per outcome falls over time.
- **Failure modes:**
  - building what the sponsor asks for instead of what improves the business;
  - copying one customer's solution straight into the product;
  - IT and other approvers who must say yes, which needs top-level sponsorship.
- **Why now:** McGrew's view is that AI capability is moving much faster than
  adoption, and closing that gap is the opportunity.

## Images

- The FDE pages use no AI-generated images. The generated work-scene photos
  used briefly on 2026-11-30 were removed the same day ("no AI slop"): every
  visual is now an HTML diagram or animation that explains the work. Add
  photographs only when they are real (Lumi team or clients, with
  permission).
- `public/clients/*` are the logos Cloudjet shows on
  https://cjs.vn/products/crm/, downloaded 2026-11-30 and resized; embedded
  bitmaps were extracted from the SVG wrappers to keep the page light.

## What happens when someone requests a call (since 2026-12-03)

1. The visitor answers the six questions and consent. No time is chosen. The
   form works without JavaScript; with it, it submits in place and sends the
   Analytics funnel events (see "Ads measurement").
2. `POST /fde/book` (or `/vi/fde/book`) checks the origin, validates, and
   `requestCall` (`src/lib/fde/booking.ts`) writes in **one D1 transaction**:
   - an unassigned CRM **lead** (source `inbound_web`, product line
     `lumi-fde`, source detail "… · chờ hẹn giờ", next step
     `CALLBACK_ACTION` "Gọi hoặc nhắn Zalo cho khách để hẹn buổi trao đổi FDE
     30 phút …" due today), with the same need text as before;
   - the website-enquiry row (`crm_inbound`, payload `schedule: "callback"`);
   - a `lead_inbound` event (`schedule: "callback"`), announced in Lark with
     "Khách chưa chọn giờ: gọi hoặc nhắn Zalo để hẹn …";
   - an `fde_call_requests` row (migration 0064), used only for the limits.
3. Nothing is emailed. The page says the team will call or message on Zalo
   within one working day to agree the time.
4. The CRM team assigns the lead, calls, agrees the time and sends the meeting
   link itself (CRM tasks/calendar). No slot is held, so there is no review
   panel, invitation, reminder or manage link for these leads.

Limits for requests: 3 per connection per hour and 10 per Vietnam day, 8 per
hour site-wide, and one request per email or phone within
`REQUEST_OPEN_DAYS` (7 days); a repeat is answered "already_requested" (we
already have your request). Honeypot, no links and the spam-word list as
before. `GET /api/fde/availability` still answers, so a page cached before
the change keeps working; nothing on the current page calls it.

## Bookings made before 2026-12-03 (slot flow)

Kept unchanged so existing bookings finish their review, invitation,
reminders and cancellation. New submissions no longer create bookings.

1. The visitor picked an open slot (Vietnam time) and answered a short form.
   Open times came from `GET /api/fde/availability`.
2. `POST /fde/book` (or `/vi/fde/book`) checks the origin, validates, and in
   **one D1 transaction** writes:
   - an unassigned CRM **lead** (`crm_lead_records`: source `inbound_web`,
     product line `lumi-fde`, next step "Duyệt lịch trao đổi FDE …" due
     today). The lead's need holds the task, headcount, budget and whether
     the email is a company domain or a free mailbox; the phone is stored in
     E.164 (`+84…`);
   - the website-enquiry row (`crm_inbound`, source `runlumi.app/fde`);
   - a `lead_inbound` event, which the Lark bot announces to the sales group
     with the call time, "waiting for approval in the CRM", budget, headcount
     and email type (no phone numbers or emails in Lark);
   - the booking (`fde_bookings`, `review_state = 'pending'`). It holds the
     slot at once; a unique index on held slots makes a double booking
     impossible.
3. **Nothing is emailed at booking time** (owner, 2026-12-02). The page says
   the time is held and the team will reply within one working day.
4. **Review in the CRM.** The lead page shows the call with "Approve and send
   invitation" and "Reject" to Sales Managers and Admins (`crm.team`; checked
   on the server, `src/lib/crm/routes/leads.ts`).
   - Approve issues a new private manage link (only its SHA-256 is stored),
     sends the invitation from `hi@runlumi.app` with an `invite.ics`
     (METHOD:REQUEST) and records a `fde_approved` event. The invitation is
     the first email the person gets; the manage link is in its body only,
     never in the calendar entry.
   - Reject frees the slot, records `fde_rejected` and sends nothing; the
     team follows up itself if it wants to.
5. The ten-minute cron (`src/worker.ts`, `src/lib/fde/reminders.ts`):
   - announces a request still waiting 24 hours after booking again in Lark
     (`fde_review_overdue`, once);
   - lets a request expire, freeing the slot and emailing nothing, when it is
     still unapproved an hour before the call or 48 hours after booking
     (`fde_expired`). Not 12 hours before: slots start the next working day,
     so an evening booking would expire before anyone opened the CRM;
   - for approved calls only, sends a reminder the day before (26 to 3 hours
     ahead) and one an hour before (70 to 10 minutes ahead), and retries
     invitations that failed for a reason that can fix itself or were
     interrupted mid-request (three attempts at most). Retried invitations
     carry no manage link (it is not stored); the person can reply to the
     email to change the time. Each send is claimed first, so overlapping runs
     never send twice; a claim left in `sending` is not retried automatically.
6. Cancelling from the manage link frees the slot, emails a calendar
   cancellation (METHOD:CANCEL), adds a note to the lead (announced in Lark)
   and changes the lead's next step.

The team assigns the lead from the Leads board like any website enquiry and
joins the call. Booking does not assign an owner or confirm a commercial
relationship.

## Bot check: Cloudflare Turnstile (2026-12-14)

The owner asked for Turnstile on the request form after the Dec 2026 funnel
showed many empty-form presses (those are stopped by the browser-side checks
before any server call, so Turnstile does not change that number).

- **Widget:** `lumi-fde-form-production` in the RunLumi Cloudflare account,
  hostnames runlumi.app and www.runlumi.app, mode **Invisible** (owner's
  choice): nothing appears on screen. Cloudflare allows Invisible only when
  the site's privacy policy cites its Turnstile Privacy Addendum; that is the
  "Bot check" section of `/privacy` and `/vi/privacy` (`src/data/privacy.ts`,
  linked from the company footer). Keep it while the widget is Invisible. The
  client renders with `appearance: "interaction-only"`, so switching the
  widget to Managed needs no code change: a visitor Cloudflare doubts would
  then see a checkbox above the send button, and the send waits up to 60
  seconds for the click.
- **Never lose a real visitor (owner decision):** the check runs only when a
  complete form is sent. With no answer within 4 seconds (script blocked,
  in-app browser, slow network) the form is sent without a token and the lead
  is saved with "chưa xác minh chống bot (Turnstile)" in its source and a
  "Chống bot" line on the Lark card. Only a token Cloudflare calls invalid
  (`invalid-input-response`), one over 2048 characters, or one issued for
  another action is refused (403 with the `verification` message). Timeouts,
  network errors and other Cloudflare error codes save the lead as unverified.
- **Code:** `src/lib/fde/turnstile.ts` (server check, site key constant),
  `src/scripts/fde-client.ts` (widget), `handleBook` in
  `src/lib/fde/handlers.ts`. The verdict is in the `lead_inbound` event body
  as `turnstile` and in the Worker log as `fde_turnstile <verdict> <reason>`.
- **Secret:** `TURNSTILE_SECRET_KEY` Worker secret. Without it the check is
  off (every request is saved as before), so code and secret can be deployed
  in any order. Rotate: in Cloudflare, Turnstile, the widget, rotate the
  secret key, then `wrangler secret put TURNSTILE_SECRET_KEY`. The secret is
  not backed up anywhere; it is re-created by rotating it.
- **Local dev:** the form uses Cloudflare's always-pass test site key. Put
  `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` (pass) or
  `2x0000000000000000000000000000000AA` (fail) in `.dev.vars`; use site key
  `3x00000000000000000000FF` to see the checkbox.

## Configuration

| Item | Where | Notes |
| --- | --- | --- |
| `EMAIL` | `wrangler.jsonc` `send_email` | Cloudflare Email Service; runlumi.app is onboarded. Sender locked to `hi@runlumi.app`. Sending to any address needs the Workers Paid plan. Not inherited by `env.staging`, so staging never emails. |
| `FDE_MEETING_URL` | `infra/workspace.manifest.mjs` production vars | The Google Meet room https://meet.google.com/ecr-cqom-fcj, placed in the invitation (calendar location) and reminders. Change it in the manifest and regenerate `wrangler.jsonc`. Without it, emails say the engineer will send the link before the call. |
| Slot rules | `src/lib/fde/slots.ts` | Mon–Fri 09:00–11:30 and 14:00–16:30 Vietnam time, 30 minutes, from the next working day (never today) up to 14 days ahead, at most 4 calls a day. |
| Closed days | `CLOSED_DATES` in `slots.ts` | Fixed holidays are built in (1/1, 30/4, 1/5, 1–2/9). **Add Tết, Hùng Kings' day and company days off each year.** |
| Limits | `src/lib/fde/booking.ts` | Call requests: see above. Bookings before 2026-12-03: 3 bookings per connection per hour and 10 per Vietnam day (IPv6 counted per /64); 8 bookings per hour site-wide; one upcoming booking per email address and per phone number; honeypot field; no links in the company or task; a short spam-topic word list (SEO, backlink, casino, crypto, cá cược, vay tiền) answered with the generic "try again" message. No email verification. Turnstile since 2026-12-14 (see "Bot check"). |

Migrations `0060_fde_bookings.sql`, `0061_crm_lumi_fde.sql` (the `lumi-fde`
playbook and offer, and the booking's phone, headcount and budget columns),
`0063_fde_booking_review.sql` (review state; existing bookings count as
approved because they were already invited) and `0064_fde_call_requests.sql`
(call requests without a time) are additive. Production applies them through `npm run release` after merge.

## CRM product line

`lumi-fde` (`src/lib/crm/fde-product.ts`, installed by migration 0061) is a
playbook and offer of its own, separate from `lumi-solution`. Stages follow
the field playbook: New → Discovery call held → Qualified (owner who
approves, process owner, budget confirmed, records and access, capability gap,
conservative value model) → Paid assessment★ → Deployment proposal (acceptance
criteria, stop conditions, capabilities confirmed) → Accepted / Lost / On hold.
The offer has no list price. Converting a booked lead opens an opportunity on
this playbook. Leads and Pipeline filter by project ("Dự án": Lumi Local, Lumi FDE; see
docs/crm/README.md §4). Migration 0062 moved FDE-form leads created before
2026-12-01 from `lumi-solution` to `lumi-fde`. The lead's history shows "Đặt
lịch trao đổi 30 phút qua form Lumi FDE" with the call time, and its next step
is written in Vietnamese. The business-model canvas (`/crm/model`) does not map
`lumi-fde` yet, so such deals show there in the "neither model" count until
the owner decides which canvas holds them.

## Client list rule

`src/data/fde-clients.ts` may only contain organisations whose relationship is
already public (with the source and date checked) or for which the client gave
written permission, or that the owner confirmed as clients. Nineteen names
are the list Cloudjet publishes on https://cjs.vn/products/crm/ (checked
2026-11-30); BAGA, HotPrint, VICHEM and PrintUp were confirmed by the owner
on 2026-11-30 (`basis.kind: "owner_confirmed"`), with logos from each
company's own website. BAGA's logo is white artwork, shown as a dark
single-colour mark (`dark: true`). The page says they worked
with Cloudjet, not that they are FDE results. Names are typeset; to show a
logo, add the approved file under `public/clients/` and set `logo` (a test
checks the file exists). Publish a result only when the client agrees and the
numbers were measured together.

## Data and privacy

- The form asks for no personal name (bookings store "—", leads "Chưa rõ tên",
  emails greet "Chào anh/chị"). `fde_bookings` keeps the email, phone (E.164)
  and company needed for the invitation, reminders and the one-upcoming-call
  limit, the headcount and budget answers, plus a hashed IP and day for rate
  limiting. The lead keeps the task and answers under the CRM's existing
  access rules.
- Consent text version: `CONSENT_VERSION` in `booking.ts`, recorded as the
  lead's consent evidence. A previous do-not-contact match (phone or email)
  is flagged on the lead for the team; the person has just asked for this call.
- Emails print the person's name only after removing links, and never include
  their answers.

## Ads measurement (2026-12-01)

- FDE pages (`FdeShell.astro`) configure the Google Ads tag `FDE_ADS_TAG`
  from `src/lib/fde/analytics.ts` on the same deferred gtag.js load as Google
  Analytics. The tag builds the site-visitor audience used for retargeting.
- A booked call sends `generate_lead` (Analytics) and the Ads conversion
  `FDE_ADS_BOOKED` ("Lumi FDE - booked call", Book appointment, counted once
  per click): from `fde-client.ts` after an in-page booking, and from
  `BookPage.astro` on the no-JavaScript confirmation.
- **Form funnel (2026-12-03)**, to see where visitors leave the form
  (`src/lib/fde/analytics.ts`, sent from `fde-client.ts`), all with
  `lead_source: fde_booking` and `language`:
  `fde_form_view` (form half on screen), `fde_form_start` (first focus),
  `fde_form_field` (`field_name`, `filled_count`; once per field),
  `fde_form_submit` (`filled_fields`, `filled_count`), `fde_form_error`
  (`error_fields` such as `phone:invalid,task:short`, `error_count`; also
  `form:network`) and `fde_form_abandon` (`last_field`, `filled_fields`,
  `filled_count`; on leaving the page after starting without success).
  Only field names, counts and server error codes are sent, never values.
  In GA4, register `field_name`, `error_fields`, `last_field` and
  `filled_fields` as event-scoped custom dimensions and `filled_count`,
  `error_count` as custom metrics, then build a funnel exploration
  view → start → submit → `generate_lead`. Visitors who block Analytics are
  not counted.
- No personal data reaches Google from these events. Enhanced conversions are
  off in the page config, and the Google tag's "user-provided data
  capabilities" setting is off (tag version 2, 2026-12-01), so the tag does not
  scan the booking form. Keep both off unless the privacy review and a consent
  mechanism say otherwise.
- Retargeting audiences rely on visitors' cookies for personalised ads.
  Vietnam's Decree 13/2023 expects consent for that; the site has no consent
  banner yet, so use the audience for observation on Search only until one
  exists.

## Checks

- `tests/fde-booking.test.ts`: slots, calendar files, email errors and retry
  rules, the booking transaction, races and limits, cancellation, reminders,
  the Lark card and the client-list rule.
- Before relying on delivery, book one call with a mailbox you control, and
  check that it arrives as a calendar invitation in Gmail and Outlook, that
  the reminder arrives, and that cancelling removes the event.
