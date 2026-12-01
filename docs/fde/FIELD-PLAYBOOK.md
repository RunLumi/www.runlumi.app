# Lumi FDE — field operating playbook

Applies to new FDE engagements. Read [strategy](STRATEGY.md) and [process discovery policy](PROCESS-DISCOVERY.md). This is a public methodology and set of validation hypotheses, not an approved price list, CRM configuration, forecast or permission to access customer systems. Keep actual prices, account names, pipeline, case evidence and financial results in the authorized private CRM/workspace.

## 1. Qualify before promising

A qualified conversation involves an actual target business, a reachable owner/CEO with decision authority, a named process owner, a credible budget, an AI delivery capability gap, existing usable digital records, and a recurrent economically important workflow. A small IT/ERP team is welcome if it improves data quality, credentials and ownership; it must not be capable of independently owning the AI deployment. Do not infer qualification from firm size or job titles.

Use one concrete recent case, not a questionnaire about AI:
- What happened, from trigger to completed work? Show the real sequence with redacted examples.
- Frequency, elapsed and active time, current error/rework rate, missed orders, margin impact, delays and exceptions? Which is measured and which is an estimate?
- Who performs, approves, pays, can veto and owns each system? What tools, permissions and constraints exist?
- What would justify changing the process and buying a paid assessment or bounded deployment? What existing software/vendor alternatives already solve it?
- Can the customer supply representative, lawful, redacted cases, a baseline, a named reviewer and a commitment to adopt the workflow?

Record evidence and uncertainty separately. Reject unqualified accounts, generic curiosity, basic digitization, helpdesk, unlimited development and unsafe access. A sales introduction is not a qualified conversation. Do not collect sensitive personal data unnecessarily.

## 2. Seven-, thirty- and ninety-day validation

### Days 1–7 — buy information, not a platform

Research about 25 technical/industrial distributors and 15 freight forwarders; use existing trusted contacts, ERP/accounting partners and industry networks, then selected permission-based outreach. Keep actual lists private. Seek 8 serious workflow conversations, 4 demonstrations of actual work and 3 commitments to provide redacted representative cases. Compare distributor quote-to-order, supplier comparison/procurement and reconciliation/exception handling against freight quotation/document workflows. No bespoke free implementation; a synthetic sample is acceptable.

Stop or change the segment/workflow if fewer than three companies reveal a genuinely comparable workflow. Compare frequency, value, data access, urgency, willingness to pay, engineering effort, risk and reusable architecture. Separate discovery cohorts from delivery: do not build two vertical kits simultaneously.

### By day 30 — actual willingness to pay

Aim for at least 20 qualified conversations, three companies exposing the same workflow, two usable datasets, and either one paid bounded deployment or two paid assessments at meaningful, owner-approved private price floors. Assessment cash proves initial willingness to pay, not production adoption. Require estimated annual attributable customer benefit at least 3× first-year Lumi fees before committing to implementation; explicitly model low/base/high assumptions, all customer-side incremental costs and fee scope. This is an internal investment-screening target, not a public ROI promise.

The private operating plan must contain a minimum pilot fee, minimum assessment fee and delivery-cost budget before selling. Do not publish these experimental terms. Count confirmed cash, not interest, verbal commitments, signed quotes or gifts. If no payment after 20 qualified conversations, investigate trust, urgency, price, access and scope. If no paid deployment after 30 qualified conversations, pause the wedge and change the workflow, buyer or segment. More research, website work and hiring do not replace market feedback.

### By day 90 — demonstrate repeatability

| Metric | Proposed learning-stage gate |
|---|---|
| Paid deployments | 3 in one vertical |
| Same workflow family | ≥2 share a core architecture |
| Median deployment duration | ≤6 weeks from ready-to-build to agreed pilot acceptance; separately report sales/data access wait |
| Direct contribution margin | ≥30%, with fully loaded direct costs and founder time |
| Annual attributable customer benefit / first-year fees | ≥3×, conservative estimate corroborated by pilot evidence; report realized benefit separately |
| Reuse | ≥25% of implementation effort, measured as defined below |
| Production use | Weekly after pilot where workflow frequency supports it |
| Expansion/renewal | ≥2 of 3 credible buyer commitments or documented intent; actual paid renewal tracked separately |
| Safety | No material unauthorized actions or data incidents |

If the three projects require unrelated architectures, they validate bespoke services demand, not scalable FDE. Re-scope, narrow or stop. A failed safety gate blocks expansion regardless of revenue. Do not hide unsuccessful projects from the denominator.

## 3. Engagement lifecycle

| Stage | Entry and deliverables | Exit |
|---|---|---|
| Free discovery | One workflow, sponsor, rough economics, access feasibility; no live connection or bespoke build | Decline, or agree paid next step |
| Paid assessment (1–2 weeks) | Baseline, process map, exceptions, representative cases, architecture, costs, permissions, legal constraints, success/safety thresholds, fixed scope | Written go/no-go |
| Deployment (typically 4–6 weeks) | Narrow production slice, deterministic checks, integration adapter, evals, shadow run, reviewer UX, audit, rollback, handover | Customer acceptance, measured before/after, or stop |
| Run and scale | Named owner, scoped SLA/support, monitoring, error budget, model/version change tests, exception review, monthly value review | Renew, expand next related workflow, or retire safely |

At kickoff, write down assumptions, permissions, explicit out-of-scope actions, process owner, accountable buyer, baseline, acceptance criteria and stop conditions. No autonomous external send, price commitment, purchase, data access or ERP write unless specifically authorized and tested; use human approval for risky decisions. Verify audit and rollback, cost and latency, permissions and tenant isolation before production. If an integration is unavailable, use a safer bounded manual handoff or decline; do not invent capabilities. The smallest reliable slice beats a broad demo.

Every engagement ends with three artifacts: (1) customer handover and measured evidence, (2) a redacted field retrospective (what repeats, what is unique, what failed), (3) a reusable asset or a documented reason not to generalize. Respect IP rights; never move raw customer data, confidential business rules or customer evaluation examples to another tenant without explicit lawful authorization.

## 4. Unit economics and capacity

Use actual costs in private financial records. Track assessment, deployment and managed operations separately; avoid counting accepted but unpaid deals as collected cash.

- Direct contribution = recognized fee revenue less loaded delivery labor (including allocated founder/domain time), direct infrastructure/model costs, direct travel, subcontractors, support and channel fees attributable to delivery. Contribution margin = contribution / recognized fee revenue. Track cash separately and reconcile recognition and cost classification with Finance.
- Loaded labor rate = monthly fully loaded staff cost / available delivery hours. If cost is spread only over billable hours, account for nonbillable discovery, bench, reuse and learning once, not twice. Time allocations must reconcile to paid hours. Plan effective billable utilization around 60–70% as a hypothesis; measure actual utilization and reserve capacity for support, travel, retrospectives and reuse.
- Acquisition cost = attributable prospecting, founder/sales time, partner costs and acquisition spend / new paying accounts. Never use leads as the denominator. Report unknown if allocation is incomplete. Do not double count referral fees between acquisition and contribution calculations; show a reconciliation.
- Customer benefit ratio = conservatively estimated annual attributable benefit before Lumi fees, net of incremental customer-side costs / total first-year Lumi fees. Separate realized benefit from projections, and incremental contribution margin from revenue. Do not count labor capacity as saved cash unless it really is realizable.
- Support load = hours/customer/month plus incidents, escalations and infrastructure cost; distinguish recurring revenue from one-time deployment fees. Reserve capacity for churn and unplanned incidents.
- Payback = acquisition cost / monthly recurring contribution where recurring contribution is positive and comparable; one-time deployment contribution and actual cash payback should be reported separately. Company profitability additionally depends on non-delivery overhead, taxes, capital needs and churn.

Initial research target margins: assessment ≥50%; deployment ≥35% after learning; stabilized managed operation ≥55%; second workflow ≥45%. These are proposed hurdles, not evidence. At learning-stage gate use ≥30% direct margin and report variance; by month 12 aim for >40% blended direct contribution margin with a reconciled cost allocation.

Capacity must be modeled in engineer-months, not headcount optimism. If N engineers each provide u usable delivery months per calendar month, new deployment demand plus managed support demand plus committed work must fit N×u. A pilot requiring twice the expected effort can consume the entire margin. Test low/base/high delivery effort, support load, collection delay and churn before hiring.

## 5. Field-to-product learning

Make the standard deployment stack tenant configuration + vertical workflow kit + connector adapters + shared evaluation harness + governed runtime. Reuse only authorized generic assets. Prefer API and structured data integration; use desktop interaction only if necessary, controlled and resilient. Screenpipe-like observation is optional discovery instrumentation, not runtime or core IP.

Maintain a versioned vertical kit:
- workflow/trigger/decision/exception map, canonical data schema and mapping contracts;
- reusable connectors, scopes, mock fixtures and deterministic checks;
- risk-specific evaluation cases (synthetic or authorized reusable examples), acceptance and regression criteria;
- deployment/configuration, observability, review/approval, rollback, tenant isolation, incident response and handover;
- documented field findings, customer-specific deltas and actual delivery effort.

Measure reuse against comparable historical work packages: reused implementation and test capability effort-equivalent / total estimated effort for those same packages before reuse. Track actual engineering hours, first-value time and defect/support trends alongside it. Do not use copied lines of code or inflated baseline estimates as success. Record uncertainty and methodology changes; compare like-for-like cohorts.

Customers 1–3: learn; 4–10: target >30% reuse; 11–25: >50%; 26+: >70% on comparable non-customer-specific work, excluding unique integrations only if reported separately. These are targets, not proven economics. Reject a multi-tenant platform or recorder build without evidence of repeated need.

## 6. Conditional 12-month plan

| Period | Goal | Evidence before adding investment |
|---|---|---|
| Months 1–3 | Founder-led discovery, paid proof in one vertical | 90-day gate above |
| Months 4–6 | First vertical kit and repeatable onboarding | Comparable deployments reduce engineering effort and risk |
| Months 7–9 | Partner distribution experiment | Qualified introductions, paid conversion, attribution and agreed private incentive economics |
| Months 10–12 | Expand capacity, not org chart | Sustained utilization, acceptable contribution, cash visibility, support capacity and demand |

Early team hypothesis: founder/commercial lead, 2–3 FDEs, one shared product/platform engineer only as repeatable demand justifies it. Cross-functional engineers should own discovery, implementation, evaluation, acceptance and handover; do not hire separate large sales/customer-success teams ahead of paid proof.

At month 12 target 8–12 paying customers in one vertical, more than half on the same core workflow family, ≥50% reuse, >40% direct contribution margin, documented second-workflow expansion and partner-sourced pipeline. If these do not emerge, the business may be viable consulting but has not validated scale. Do not count partner announcements, code written or hours worked as customer evidence.

## 7. Weekly evidence review

Review private CRM/financial evidence, not marketing metrics: qualified sponsor conversations, comparable workflows, authorized case access, paid conversion and confirmed cash, sales cycle, time to first verified value, active weekly use, customer benefit/error/rework, deployment hours, utilization, contribution, reusable assets, support/incident burden, renewals, referrals and partner attribution. Include failures and unknowns. Update assumptions and choose one next falsification test. Maintain an evidence/decision log; do not modify historical CRM records to fit the narrative.

See [strategy](STRATEGY.md), [research](RESEARCH-2026-11-30.md) and [process discovery policy](PROCESS-DISCOVERY.md).
