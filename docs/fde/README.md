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

- **Qualification:** owners and operations leaders without an internal AI deployment team; one costly workflow, usable software/data and a decision-maker who can approve. Prioritize industrial distribution and test quote-to-order against procurement, reconciliation and freight-forwarding workflows. Keep booking friction low; qualify budget, sponsor, IT capability and workflow in the call.

- **Ways to start:** AI assessment (1–2 weeks) → deployment sprint (4 weeks)
  → run and scale (monthly). Each has a fixed scope and price agreed in
  writing; no prices are published (the CRM's `lumi-solution` offer has no
  list price). Publish prices only after the owner sets them.
- **Objections answered on the page:** FAQ on cost of the call, replacing
  software, data, AI mistakes and time to results; trust points include
  testing on real cases before launch (evals) and no lock-in to one AI model.
- **Less friction:** only time, name, email, company, the task and consent
  are visible; role, phone, volume and software sit in an optional block. A
  phone-only "Book" bar hides while the hero button or the form is on screen.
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
  businesses in Vietnam and Southeast Asia. Never claim "top", "best" or
  "#1"; rank by being the clearest, most quotable answer.
- **On the page:** keyword titles and descriptions per locale; an
  answer-first "What is FDE?" as the first FAQ; area served stated in plain
  words; company identity (Singapore entity, HCMC office, tax ID) next to the
  form.
- **Structured data** (`FdeSchema.astro`): Organization, Service (area
  served Vietnam, Singapore, Southeast Asia; offer catalog without prices),
  WebPage, BreadcrumbList and FAQPage built from the visible FAQ, so the
  markup never says more than the page.
- **Share images:** `public/fde/og-en.jpg`, `og-vi.jpg` (1600×900).
- **AI answer engines:** `public/llms.txt` and `llms-full.txt` describe Lumi
  FDE. Cloudflare AI Crawl Control for runlumi.app allows search, training
  and agent crawlers (changed by the owner on 2026-11-30), so the live
  robots.txt is this repository's `Allow: /`.
- **Speed:** photos are `astro:assets` sources (`src/assets/fde/`) built into
  AVIF/WebP at 480–1536 px with `sizes`; Google Analytics loads after the
  page is idle on FDE pages (`deferAnalytics`). Lighthouse on the production
  build: 98–100 in performance, accessibility, best practices and SEO, on
  mobile and desktop.

## Animations

Three illustrative animations show how the work is done, not decoration
(DESIGN.md §13.1). Each illustrative workflow carries a small
"Illustration / Minh họa" tag, plays once when it comes into view, uses
transform and opacity only, and shows its final state with reduced motion
or without JavaScript (`src/scripts/fde-client.ts`):

- **Agent run (hero, `AgentRun.astro`):** one case moves through read →
  extract → tool call → confidence against the agreed bar → act → log, then
  an exception goes to a person. Case IDs and names ("Sen Trading", "Lan")
  are fictional; "41 s vs about 6 min" is illustrative. A Replay button
  appears after it finishes.
- **Evals grid (trust section, `EvalsGrid.astro`):** 100 past cases tested
  before launch against the go-live bar; illustrative split 96/4/0.
- **Savings bars:** minutes per case today and with AI, driven by the
  calculator inputs.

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

- `src/assets/fde/*.jpg` (and the share images in `public/fde/`) are AI-generated images (Codex image generation,
  2026-11-30). At the owner's request (2026-11-30) the page no longer labels
  them; instead every caption describes an activity and never claims that a
  photo shows a real client, office, result or the Lumi team. They show work
  scenes without faces, brands or readable data. Replace them with real
  photographs (with permission) when available.
- `public/clients/*` are the logos Cloudjet shows on
  https://cjs.vn/products/crm/, downloaded 2026-11-30 and resized; embedded
  bitmaps were extracted from the SVG wrappers to keep the page light.

## What happens when someone books

1. The visitor picks an open slot (Vietnam time) and answers a short form. The
   form works without JavaScript; with it, open times load from
   `GET /api/fde/availability` and the form submits in place.
2. `POST /fde/book` (or `/vi/fde/book`) checks the origin, validates, and in
   **one D1 transaction** writes:
   - an unassigned CRM **lead** (`crm_lead_records`: source `inbound_web`,
     playbook `lumi-solution`, next step = the call, due on the call date, so
     it also appears on the CRM calendar);
   - the website-enquiry row (`crm_inbound`, source `runlumi.app/fde`);
   - a `lead_inbound` event, which the Lark bot announces to the sales group
     with the call time (no phone numbers or emails in Lark);
   - the booking (`fde_bookings`). A unique index on confirmed slots makes a
     double booking impossible.
3. After the commit, the invitation goes out from `hi@runlumi.app` with an
   `invite.ics` (METHOD:REQUEST) so it lands in the person's calendar. It
   contains a private manage link (only its SHA-256 is stored) to cancel. The
   link is in the email body only, never in the calendar entry.
4. The ten-minute cron (`src/worker.ts`, `src/lib/fde/reminders.ts`) sends a
   reminder the day before (26 to 3 hours ahead) and one an hour before
   (70 to 10 minutes ahead), and retries invitations that failed for a reason
   that can fix itself or were interrupted mid-request (three attempts at
   most). Retried invitations carry no manage link (it is not stored); the
   person can reply to the email to change the time. Each send is claimed first,
   so overlapping runs never send twice; a claim left in `sending` is not
   retried automatically.
5. Cancelling from the manage link frees the slot, emails a calendar
   cancellation (METHOD:CANCEL), adds a note to the lead (announced in Lark)
   and changes the lead's next step.

The team assigns the lead from the Leads board like any website enquiry and
joins the call. Booking does not assign an owner or confirm a commercial
relationship.

## Configuration

| Item | Where | Notes |
| --- | --- | --- |
| `EMAIL` | `wrangler.jsonc` `send_email` | Cloudflare Email Service; runlumi.app is onboarded. Sender locked to `hi@runlumi.app`. Sending to any address needs the Workers Paid plan. Not inherited by `env.staging`, so staging never emails. |
| `FDE_MEETING_URL` | `infra/workspace.manifest.mjs` production vars | The Google Meet room https://meet.google.com/ecr-cqom-fcj, placed in the invitation (calendar location) and reminders. Change it in the manifest and regenerate `wrangler.jsonc`. Without it, emails say the engineer will send the link before the call. |
| Slot rules | `src/lib/fde/slots.ts` | Mon–Fri 09:00–11:30 and 14:00–16:30 Vietnam time, 30 minutes, 12 hours' notice, 21 days ahead, at most 4 calls a day. |
| Closed days | `CLOSED_DATES` in `slots.ts` | Fixed holidays are built in (1/1, 30/4, 1/5, 1–2/9). **Add Tết, Hùng Kings' day and company days off each year.** |
| Limits | `src/lib/fde/booking.ts` | 5 bookings per connection per Vietnam day (IPv6 counted per /64); 8 bookings per hour site-wide; 2 future bookings per email address; honeypot field. There is no email verification or CAPTCHA yet: if the form is abused, add Turnstile or hold bookings until the emailed link is confirmed. |

Migration `0060_fde_bookings.sql` is additive. Production applies it through
`npm run release` after merge.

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

- `fde_bookings` keeps the name, email and company needed to send the
  invitation and reminders, plus a hashed IP and day for rate limiting. The
  lead keeps the rest (role, optional phone, workflow, volume, systems) under
  the CRM's existing access rules.
- Consent text version: `CONSENT_VERSION` in `booking.ts`, recorded as the
  lead's consent evidence. A previous do-not-contact match (phone or email)
  is flagged on the lead for the team; the person has just asked for this call.
- Emails print the person's name only after removing links, and never include
  their answers.

## Checks

- `tests/fde-booking.test.ts`: slots, calendar files, email errors and retry
  rules, the booking transaction, races and limits, cancellation, reminders,
  the Lark card and the client-list rule.
- Before relying on delivery, book one call with a mailbox you control, and
  check that it arrives as a calendar invitation in Gmail and Outlook, that
  the reminder arrives, and that cancelling removes the event.
