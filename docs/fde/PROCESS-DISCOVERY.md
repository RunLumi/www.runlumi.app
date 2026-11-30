# Process discovery — observe work without surveillance

Scope: optional FDE workflow discovery for a named business problem, not employee monitoring. No recording tool is approved for customer deployment simply by appearing in this document. [Strategy](STRATEGY.md) and [field playbook](FIELD-PLAYBOOK.md) govern selection and delivery.

## Default hierarchy

1. Interview and walk through a real redacted case.
2. Direct, consensual shadowing with the process owner; record only necessary notes.
3. Authorized system logs / ERP exports; structured process mining if event logs support it.
4. Only if important cross-app steps remain unknown, evaluate a narrowly bounded, voluntary local recorder such as Screenpipe, against the cheaper approaches.

The objective is a reviewed workflow specification: trigger, inputs, steps, systems, decisions, handoffs, exceptions, owners, output and source provenance. It is not a recording archive, productivity leaderboard or employee profile. A capture is evidence, never permission to act.

## Screenpipe: status and license gate

The [canonical project](https://github.com/screenpipe/screenpipe) describes local computer history, screen/audio capture, accessibility-first extraction with OCR fallback, local storage/search, REST API and integrations; see [project README](https://github.com/screenpipe/screenpipe/blob/main/README.md) and [official documentation](https://docs.screenpi.pe/). Its discovery/review workflow is a candidate diagnostic aid, not proof of production suitability or a Lumi integration.

On 2026-11-30, the repository [LICENSE.md](https://github.com/screenpipe/screenpipe/blob/main/LICENSE.md) was read directly (Git blob SHA `97e41ae4fbb23a737a3ff360dc50207212c374a3`). It is the Screenpipe Commercial License, not MIT:
- Source-built commercial use requires a paid Enterprise plan and express commercial license; limited evaluation/testing up to seven days is not authorization for live customer delivery.
- Official prebuilt app use is governed separately by terms and subscription: individual licenses cover personal devices/work use up to four users per company; five or more users require Team/Enterprise; shared/unattended/server use requires commercial agreement. Verify actual terms and applicability for any customer engagement.
- Embedding, redistribution, managed service or competing product use require express authorization under the source license. Earlier MIT releases may remain MIT; independently verify exact version, history and all dependencies before relying on that.
- Recheck license/terms for the pinned release and obtain written permission covering Lumi's use, including consultant/customer arrangements, before deployment. Do not assume an individual app subscription grants embedding or service rights. No vendor installation, license purchase, source fork, dependency or recording is authorized by this strategy.

Screenpipe's [README](https://github.com/screenpipe/screenpipe/blob/main/README.md) describes local storage and optional external data paths; review version-specific privacy documentation and release notes before use. The research notes that telemetry, sync, cloud models/transcription and integrations may create external data paths, and accessibility text, window titles/URLs, frames and indexes may contain secrets or personal data. Local-first does not mean safe, fully offline or compliant. Test the actual build and settings, including exclusions/redaction, all storage/index paths, network traffic and deletion behavior using synthetic sensitive test data; do not rely on advertised features or delayed redaction.

## Legal and trust gate

Vietnam's [Law 91/2025/QH15](https://vanban.chinhphu.vn/?docid=214590&pageid=27160) and [Decree 356/2025/NĐ-CP](https://vanban.chinhphu.vn/?docid=216387&pageid=27160) took effect on 2026-01-01 according to the research's official references. These regulate personal-data processing; specific obligations, including processing/transfer impact assessments when applicable, require review for each engagement. This is not a legal opinion or finding of compliance. Before recording, have authorized legal/privacy/security reviewers determine lawful basis, roles, notice, employee rights, customer/third-party data, contracts, processing/transfer/residency, retention, access and incident responsibilities under current law. Employee participation must be meaningful and voluntary; employer approval alone is not permission to capture all employee or third-party data.

Do not proceed without a written, approved scope, documented lawful basis, participant opt-in and pause/withdrawal, system/data owner approval, valid license and test evidence. Provide an equally viable non-recording discovery option without disadvantage to participants. Never covertly record, intentionally capture passwords/tokens/keystrokes or other credentials, personal communications, unrelated work or use data for employee scoring or disciplinary monitoring.

## Candidate experiment (only after approvals)

| Control | Default |
|---|---|
| Purpose | One named workflow; explain what, why and how the data will be used |
| Participants | 1–2 consenting process owners; no mandatory participation |
| Window | 3–5 working days at most; explicit session start/stop only when doing that workflow; shorter if enough evidence |
| Applications | Explicit allowlist and sensitive-window exclusions; password managers, banking, private messaging and unrelated apps excluded |
| Audio/input | Audio, microphone, input/keystroke and clipboard capture off; if unavailable, choose another method |
| Storage | On approved device, encrypted and access-limited; localhost only, no remote/LAN exposure by default |
| Network | Sync and telemetry off, outbound blocked unless approved, local models or explicitly authorized processor only |
| Redaction | Minimize at collection; verify exclusions and all output/index paths; stop if sensitive content leaks |
| Retention | Proposed maximum 7–14 days, raw capture deleted as soon as reviewed abstraction is validated; shorter if feasible; document any legally required exception |
| Review | Participant reviews and can correct/remove derived evidence before sharing; export minimal approved process map, not raw timeline |
| Execution | Separate authorized workflow, identities and permissions; no recording-derived auto-action |

Collect the smallest sample possible, preferably a participant-controlled redacted demonstration with no ongoing capture. Verify pause, denylist/allowlist behavior, redaction, no unexpected network traffic, deletion of raw data and derived indexes/backups, and access controls before any real recording. Stop immediately on consent withdrawal, unexpected data, failed controls, license/approval lapse or incident. Document incident response and verified deletion; do not silently resume.

## Test the instrument, not the customer

Use manual discovery as control. Compare engineer discovery hours, time to participant-approved process map, genuinely new exceptions identified, correction burden, privacy/consent friction, licensing/tool cost and incremental value. Continue only if a controlled instrument materially improves reliable workflow discovery versus simpler methods without increasing unacceptable risk. If it does not, drop it. Do not build a proprietary recorder before five to ten paid deployments demonstrate repeated need and an approved business case.

RunLumi personal memory and enterprise FDE remain distinct. No automatic transfer of personal memory into company data, no forced integration, and no reuse of capture data across customers. The execution layer is separate from capture.
