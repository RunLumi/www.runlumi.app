# Workspace security: passkeys, step-up and the audit log

Owner: redesign workstream 4 (`claude/rd4-security`). Decisions R-08 to R-12 in
[docs/redesign/README.md](../redesign/README.md) apply. AGENTS.md wins on any
conflict.

## What EmDash provides (verified against `emdash@0.38.0`)

| Capability | EmDash 0.38 | Used here |
|---|---|---|
| Sign-in methods | Passkey (`/_emdash/api/auth/passkey/*`), magic link, invite, OAuth (GitHub/Google when configured), dev bypass (local only) | EmDash stays the only sign-in. |
| Passkey storage | `credentials` table in `CONTENT_DB` (SEC1 public key, COSE algorithm, signature counter, transports, name, `last_used_at`) | Read for verification; counter and `last_used_at` updated exactly as EmDash's adapter does. |
| Add a passkey | `POST /_emdash/api/auth/passkey/register/{options,verify}` for any signed-in user, `X-EmDash-Request: 1` header, maximum per user enforced by EmDash | The Workspace passkey page calls these endpoints, so the passkey is EmDash's. |
| Sign-in method in the session | **Not recorded.** The session holds only `{ user: { id } }`. | The Workspace therefore asks for its own passkey check once per session (below). |
| Passkey library | `@emdash-cms/auth/passkey` (`generateAuthenticationOptions`, `verifyAuthenticationResponse`) | Same library, user verification required. |
| Admin recovery | `POST /_emdash/api/admin/users/:id/send-recovery` emails a sign-in link | See "Recovery" below. |

No password, second login, or app-owned cookie is added. The Workspace keeps
two facts in the existing EmDash (Astro) session, each bound to the user ID:
the time of the last Workspace passkey check and the credential used.

## Deployment switch: `WORKSPACE_PASSKEY_REQUIRED`

**Step-up is always on:** exports, deletes, access changes, API token
creation and passkey removal need a passkey check from the last 5 minutes.
Failed passkey checks are limited to 10 per person per 15 minutes (`429`), and
nothing more is audited while limited.

Rules 1 and 2 below, and the passkey-registration guard, apply when the
Worker variable `WORKSPACE_PASSKEY_REQUIRED` is exactly `"true"`. From round 2
of the redesign (founder, 2026-10-30) production ships it as `"true"`
(`infra/workspace.manifest.mjs` → `wrangler.jsonc`). Staging keeps `"false"`
until the founder creates its resources. Turning it off is the same change
back to `"false"`, then merging (merging `main` deploys).

The integration suite runs with the switch on.

### Rollout: what each person sees on the first visit after release

Nobody is locked out: a person with no passkey creates one on the way in.

| Who | First visit after release |
|---|---|
| Signed out (anyone) | A private page sends them to **Sign in** (`/workspace/sign-in`, EN/VI): work email, *Sign in with passkey*, *No passkey yet? Email me a sign-in link*, *Lost your passkey?* |
| Signs in **with a passkey** (most people: EmDash invites register one) | EmDash signs them in; that passkey sign-in (with user verification) is also the session's Workspace check, so there is no second prompt. If they have no anti-phishing code yet, they set it once (step 3), then land on the page they asked for. |
| Signs in **by link** (magic link, recovery link, OAuth) and **has a passkey** | One passkey check (`/workspace/verify`), then the code if missing, then their page. |
| Signs in by link and has **no passkey yet** | Step 2 of 3: *Create a passkey to continue*. EmDash's own registration stores it (any EmDash role may), and it counts as this session's check. Then step 3, the code, then their page. |
| Lost every passkey | *Lost your passkey?* explains the steps. An admin confirms who they are (in person or by video), opens a 24-hour recovery window on **Admin › Security** and sends an EmDash recovery link. The person signs in with it and creates a new passkey; the window closes once used. |
| System Super Admins | The same as everyone. Recovery for an admin needs another admin; with one System Super Admin, Admin › Security says so. |

Later sessions: a passkey sign-in opens the Workspace directly; a link
sign-in asks for one passkey check; the session check lasts up to 12 hours.

Before merging the switch (owner):
1. **Admin › Security** lists who has no passkey, only one, or no code. People
   without them are not blocked; they create them on the way in.
2. Tell the team: "Next time you open the Workspace, it asks you to sign in
   with a passkey (or create one) and to choose an anti-phishing code."
3. Email sign-in links need an EmDash email provider. Without one, people with
   no passkey yet need an invite or recovery link from an admin (EmDash
   admin › Users). See "Email and the anti-phishing code" below.

## Rules

1. **Workspace passkey check (R-08).** Every private Workspace page and API
   (`/workspace`, `/admin/jobs`, `/crm`, `/hrm`, `/finance`, `/api/admin`,
   `/api/hrm`, `/api/finance`) requires one passkey check in the current
   EmDash session, at most 12 hours old. Signed-out visitors go to
   `/workspace/sign-in?next=…`. Signed-in pages without the check redirect to
   `/workspace/verify?reason=session`; APIs answer `401 {"error":{"code":"passkey_required"}}`.
   A person with no passkey creates one on that page first. There is no opt-out.
   Two EmDash events also count as the check, both bound to the user ID: a
   passkey sign-in through `/_emdash/api/auth/passkey/verify` whose assertion
   carries user verification (the middleware reads the flag from the
   authenticator data EmDash just verified and checks the credential belongs to
   the signed-in user), and a guarded passkey registration whose attestation
   carries user verification.
2. **Anti-phishing code (R-08).** After the passkey check, every page needs the
   person's own code (Tài khoản của tôi › Bảo mật, `/workspace/account/security`).
   4–20 letters, numbers and spaces; not their name or email. Changing it needs
   step-up. The audit log records that it changed, never the value.
3. **Step-up.** Exports, deletions, access changes and API token creation need
   a passkey check from the last **5 minutes**. Failed attempts are audited.
4. **Audit.** Every passkey check (success or failure), access change, export
   and agent call is a row in the append-only `workspace_audit` table.

## Using step-up in your route (workstreams 2 and 3)

Server guard, after the permission and same-origin checks and before reading
data or the form:

```ts
import { stepUpGuard } from "../lib/workspace/step-up";

const stepUp = await stepUpGuard(context);          // APIContext or { session, locals, request, url }
if (stepUp) return stepUp;                          // 303 to /workspace/verify, or 403 JSON for fetch()
```

In an Astro page loader use `stepUpGuard({ session: Astro.session, locals: Astro.locals, request: Astro.request, url: Astro.url }, { vi, next: Astro.url.pathname })`.
Inside CRM `handlePost` handlers call `await requireStepUp(astro.session, ctx.actor.id)`;
`handlePost` turns the thrown `StepUpRequiredError` into the redirect.

A browser navigation returns to the page that started the action (same-site
`Referer`, else `next`) after verifying; the person submits again. A `fetch()`
caller (Accept or Content-Type `application/json`) receives
`403 {"ok":false,"error":{"code":"step_up_required","verify":"/workspace/verify?..."}}`.

To show the state before submitting, `stepUpRemaining(Astro.session, user.id)`
returns the seconds left (0 = a check will be asked for).

Wired today: `/workspace/users` (grant, update, revoke), CRM token creation
(`/crm/api`), hiring CSV export, application delete, retention purge, role
and question delete, Finance report export, HRM report, snapshot and personal
data exports.

## Tests

`tests/support/synthetic-passkey.mjs` is a P-256 authenticator that signs real
assertions. Integration sessions (`tests/integration/helpers.mjs`) register it
in EmDash's `credentials` table on first use and run the real
options/verify ceremony whenever the server asks for a passkey check, then
retry the same request with the same `request_key`. `rawGet`/`rawPost` skip
the retry so a test can assert the denial itself.

## Adding passkeys and recovery

- For Workspace people (members, including revoked ones, and System Super
  Admins), the middleware guards EmDash's `/_emdash/api/auth/passkey/register/*`:
  - the first passkey of an account is allowed (trust comes from the EmDash
    sign-in, as in EmDash itself);
  - another passkey needs step-up with an existing one;
  - or a 24-hour recovery window an admin opened on **Admin › Security**
    (never for oneself, identity confirmation and reason required, used once,
    audited).
- Every passkey added is audited (`passkey_added`).
- Renaming and removing: **My account › Security** calls EmDash's
  `/_emdash/api/auth/passkey/:id` (PATCH, DELETE), which acts only on the
  signed-in person's own passkeys and keeps the last one. For Workspace people
  the middleware requires step-up before DELETE (always on) and audits
  `passkey_removed`. Every EmDash role can do this; the Workspace no longer
  links to `/_emdash/admin/settings/security`.
- Recovery: the person reads the steps on `/workspace/recovery` (their own
  state when signed in). The admin confirms who the person is (in person or
  by video; a required checkbox), writes how, opens the window, then sends
  an EmDash recovery sign-in link (EmDash admin › Users). EmDash 0.38 cannot
  delete another person's passkeys, and there is no SMS or emailed code.
- People outside the Workspace (CMS-only accounts) are left to EmDash.

## Email and the anti-phishing code

- The app sends email to Workspace people through no channel today, and
  `astro.config.mjs` configures no EmDash email provider, so EmDash's own
  system emails (magic link, invite, recovery) are not sent in production
  either. EmDash system emails skip plugin hooks, so they could not carry the
  code without an EmDash change.
- `src/lib/workspace/email.ts` is the only way this app composes email to a
  Workspace person: the recipient's code is the first line, text is plain,
  links stay on runlumi.app, and no code means no email.
- One exception, outside the Workspace: people who book an FDE triage call on
  /fde receive their invitation, reminders and cancellation from
  hi@runlumi.app through the Cloudflare Email Service binding `EMAIL`
  (`src/lib/fde/mail.ts`, docs/fde/README.md). Those are customers, not
  Workspace users, so they have no anti-phishing code; the messages contain
  only the booking they asked for. This transport is not used for Workspace
  notifications.
- Notification rules use it. Until an email provider is chosen (founder
  decision), email deliveries are recorded as `email_not_configured`.

## Notification rules and webhooks (R-09)

- **Admin › Notification rules**: CRM events (the same kinds the Lark bot
  announces), safe conditions (playbook, minimum expected value, outcome),
  channels (email, webhooks) and internal recipients (record owner, System
  Super Admins, roles, people). Each recipient gets only records their own CRM
  access shows. Versioned (stale edits refused), audited, step-up to save.
- **Admin › Webhooks**: Slack, Discord and Microsoft Teams (Workflows or
  Office 365 connector) incoming webhooks, next to the built-in Lark bot
  (unchanged, configured by Worker secrets).
  - URLs are validated per platform, sealed with AES-GCM using the
    `WORKSPACE_WEBHOOK_KEY` Worker secret (≥32 characters, optional) and shown
    only as a hint. Without the key nothing can be added or sent.
  - Content is the Lark card (`src/lib/crm/lark/cards.ts`): no contact phone
    numbers or emails, free text excerpted and masked, discovery values never
    sent; mentions disabled on every platform.
  - Delivery runs on the existing ten-minute cron, each (rule, event, target)
    is claimed once, and ten failures in a row pause the webhook.
- Department-based recipients are not offered: the Workspace has no
  department model outside HRM employment data.

## AI agents (R-10)

See [docs/crm/API.md §5](../crm/API.md). Admins set per-module levels on
**Admin › AI agents**; every call is audited.

## Audit log review (R-11)

**Admin › Audit log** (`/workspace/audit`, users.manage) lists `workspace_audit`
and, when Finance is set up, the Finance audit history (export chunks
excluded), newest first, with quick filters, person, module, outcome, source,
dates and text. A row opens the event. CSV export (`/api/workspace/audit/export.csv`,
up to 5,000 rows, formulas neutralised) needs step-up and is itself audited.
`workspace_audit` is append-only by trigger from migration 0051.

## Infrastructure manifest (R-12)

`infra/workspace.manifest.mjs` → `node scripts/generate-wrangler.mjs` writes
`wrangler.jsonc`; `--check` fails when it is out of date (unit-tested);
`--plan` prints, never runs, the staging provisioning commands. Production
names and IDs are unchanged. `env.staging` uses `lumi-workspace-*-staging`
resources in APAC, `workers_dev` only, no routes, no crons, Finance and HRM
off, and placeholder D1 IDs until the founder creates the databases.
