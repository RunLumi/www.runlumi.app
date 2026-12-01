// The Lumi FDE product line in the CRM: one playbook and one offer, both
// version 1, installed by migrations/0061_crm_lumi_fde.sql (tests keep the two
// in sync). Leads from runlumi.app/fde arrive with playbook `lumi-fde`.
//
// The stages follow docs/fde/FIELD-PLAYBOOK.md §3: free discovery call →
// qualified (sponsor, budget, records, economics) → paid assessment → deployment
// proposal → accepted. Run-and-scale is delivery after the sale, not a stage.
// No list price: prices are agreed in writing per engagement and are not
// public (docs/fde/README.md "Ways to start"). After deployment, admins change
// these through the CRM UI, which writes new versions instead of editing rows.
import type { PlaybookDef } from "./playbook";
import type { SeedOffer, SeedPlaybook } from "./seed";

export const FDE_PLAYBOOK_KEY = "lumi-fde";
export const FDE_OFFER_KEY = "lumi-fde";
export const FDE_SOURCE_REF = "docs/fde/STRATEGY.md, docs/fde/FIELD-PLAYBOOK.md §3 and the FDE booking-form spec (owner, 2026-12-01)";
export const FDE_EFFECTIVE_FROM = "2026-12-01";

const opt = (value: string, en: string, vi: string) => ({ value, en, vi });

export const lumiFde: PlaybookDef = {
  stages: [
    { id: "new", en: "New", vi: "Mới", outcome: "open" },
    { id: "discovery", en: "Discovery call held", vi: "Đã trao đổi khám phá", outcome: "open", milestone: "conversation", requires: ["primary_contact", "workflow", "volume_baseline"] },
    { id: "qualified", en: "Qualified", vi: "Đủ điều kiện", outcome: "open", milestone: "qualified", requires: ["decision_maker", "process_owner", "budget_confirmed", "records_access", "capability_gap", "value_model"] },
    { id: "assessment", en: "Paid assessment", vi: "Đánh giá có phí", outcome: "open", milestone: "demo_done", skippable: true, requires: ["assessment_scope", "assessment_decision"] },
    { id: "proposal", en: "Deployment proposal", vi: "Đề xuất triển khai", outcome: "open", milestone: "proposal", requires: ["acceptance_criteria", "stop_conditions", "capabilities_confirmed", "next_step"] },
    { id: "accepted", en: "Accepted", vi: "Đã chấp thuận", outcome: "won", requires: ["accepted_quote"] },
    { id: "lost", en: "Lost / not a fit", vi: "Không tiếp tục / không phù hợp", outcome: "lost" },
    { id: "on_hold", en: "On hold", vi: "Tạm hoãn", outcome: "paused" },
  ],
  fields: [
    { key: "workflow", en: "Workflow (one recent real case, trigger to done)", vi: "Quy trình (một ca thật gần đây, từ đầu đến cuối)", type: "long_text", stage: "new" },
    { key: "volume_baseline", en: "Volume and baseline (say measured or estimated)", vi: "Khối lượng và hiện trạng (ghi rõ đo được hay ước tính)", type: "long_text", stage: "new" },
    { key: "form_headcount", en: "Staff who would use AI (from the booking form)", vi: "Số nhân viên dùng AI (khách tự khai khi đặt lịch)", type: "text", stage: "new" },
    { key: "form_budget", en: "Monthly AI budget (from the booking form, non-binding)", vi: "Ngân sách AI mỗi tháng (khách tự khai, không ràng buộc)", type: "text", stage: "new" },
    { key: "systems", en: "Software and records involved", vi: "Phần mềm và dữ liệu liên quan", type: "long_text", stage: "new" },
    { key: "decision_maker", en: "Owner/CEO who approves", vi: "Chủ/CEO duyệt chi", type: "text", stage: "discovery" },
    { key: "process_owner", en: "Process owner", vi: "Người phụ trách quy trình", type: "text", stage: "discovery" },
    { key: "budget_confirmed", en: "Budget confirmed in conversation", vi: "Đã xác nhận ngân sách khi trao đổi", type: "select", stage: "discovery", options: [
      opt("yes", "Yes", "Có"), opt("range_only", "Range only", "Mới có khoảng"), opt("no", "No", "Chưa") ] },
    { key: "records_access", en: "Usable records and lawful access", vi: "Dữ liệu dùng được và quyền truy cập hợp pháp", type: "long_text", stage: "discovery" },
    { key: "capability_gap", en: "Why they cannot own this deployment alone (IT/ERP team, if any)", vi: "Vì sao khách chưa tự triển khai được (đội IT/ERP nếu có)", type: "long_text", stage: "discovery" },
    { key: "value_model", en: "Conservative value model (low/base/high)", vi: "Mô hình giá trị thận trọng (thấp/cơ sở/cao)", type: "long_text", stage: "discovery", help_en: "Estimates, not promises; keep measured results separate.", help_vi: "Ước tính, không phải cam kết; kết quả đo được ghi riêng." },
    { key: "vertical", en: "Vertical", vi: "Ngành", type: "select", stage: "discovery", options: [
      opt("industrial_distribution", "Industrial/technical distribution", "Phân phối công nghiệp/kỹ thuật"), opt("freight_forwarding", "Freight forwarding", "Giao nhận vận tải"),
      opt("packaging_printing", "Packaging/printing", "Bao bì/in ấn"), opt("b2b_manufacturing", "Specialised B2B manufacturing", "Sản xuất B2B chuyên biệt"), opt("other", "Other", "Khác") ] },
    { key: "assessment_scope", en: "Assessment scope and dates", vi: "Phạm vi và thời gian đánh giá", type: "long_text", stage: "qualified" },
    { key: "assessment_decision", en: "Assessment decision", vi: "Kết luận đánh giá", type: "select", stage: "qualified", options: [
      opt("go", "Go", "Triển khai"), opt("no_go", "No go", "Không triển khai"), opt("rescope", "Re-scope", "Thu hẹp lại phạm vi") ] },
    { key: "acceptance_criteria", en: "Acceptance criteria", vi: "Tiêu chí nghiệm thu", type: "long_text", stage: "assessment" },
    { key: "stop_conditions", en: "Stop conditions", vi: "Điều kiện dừng", type: "long_text", stage: "assessment" },
    { key: "capabilities_confirmed", en: "Every capability in scope confirmed by Lumi", vi: "Lumi đã xác nhận mọi khả năng trong phạm vi", type: "yes_no", stage: "assessment" },
    { key: "measured_result", en: "Measured result", vi: "Kết quả đo được", type: "long_text", stage: "proposal", help_en: "Only what was measured, with evidence.", help_vi: "Chỉ ghi điều đã đo, kèm bằng chứng." },
  ],
  checklist: [
    { key: "no_unverified_promises", en: "No unconfirmed capability, integration, SLA, result or price promised", vi: "Không hứa khả năng, tích hợp, SLA, kết quả hay giá chưa xác nhận", stage: "discovery" },
  ],
  offers: [FDE_OFFER_KEY],
};

export const fdeOffer: SeedOffer = {
  key: FDE_OFFER_KEY, name_en: "Lumi FDE engagement", name_vi: "Dịch vụ Lumi FDE", charge_type: "custom", list_price_vnd: null,
  scope_en: "AI assessment (1–2 weeks), deployment sprint (typically 4–6 weeks) and monthly run-and-scale for one measured workflow. Each step has its own written scope.",
  scope_vi: "Đánh giá AI (1–2 tuần), đợt triển khai (thường 4–6 tuần) và vận hành, mở rộng hằng tháng cho một quy trình được đo lường. Mỗi bước có phạm vi riêng bằng văn bản.",
  conditions_en: "No list price: assessment, deployment and monthly fees are recorded only when agreed in writing. No free bespoke build. No invented results, integrations, SLAs or availability.",
  conditions_vi: "Không có giá niêm yết: phí đánh giá, triển khai và hằng tháng chỉ ghi khi đã thỏa thuận bằng văn bản. Không làm miễn phí theo yêu cầu riêng. Không tự đặt kết quả, tích hợp, SLA hay khả năng chưa có.",
  rules: {},
};

export const fdePlaybook: SeedPlaybook = {
  key: FDE_PLAYBOOK_KEY, kind: "solution", name_en: "Lumi FDE — AI deployment", name_vi: "Lumi FDE — triển khai AI",
  description_en: "Forward-deployed AI engineering for one costly workflow: discovery call, qualification, paid assessment, deployment proposal.",
  description_vi: "Kỹ sư triển khai AI cho một quy trình tốn kém: trao đổi khám phá, đánh giá điều kiện, đánh giá có phí, đề xuất triển khai.",
  def: lumiFde, active: true,
};
