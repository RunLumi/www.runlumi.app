// Projects ("Dự án"): a light filter over leads and opportunities, so the team
// can look at one line of business at a time (owner, 2026-12-01). It is a
// view, not a partition: companies, contacts, ownership and permissions stay
// shared across the whole company, and nothing is stored per project.
//
// - Lumi FDE: playbook `lumi-fde`, plus anything that came in through the FDE
//   booking form (`crm_inbound.source = 'runlumi.app/fde'`), including leads
//   booked before the product line existed and opportunities converted from
//   them.
// - Lumi Local: everything else (Local preview and renewal, the solution
//   playbook, legacy records and leads without a playbook).
import type { Lang } from "./i18n";

export const PROJECTS = ["local", "fde"] as const;
export type Project = (typeof PROJECTS)[number];

export const projectLabels: Record<Project, { en: string; vi: string }> = {
  local: { en: "Lumi Local", vi: "Lumi Local" },
  fde: { en: "Lumi FDE", vi: "Lumi FDE" },
};

export const projectLabel = (project: Project, lang: Lang) => projectLabels[project][lang];

/** A project from a query-string value; anything else means "all projects". */
export function readProject(value: string | null | undefined): Project | "" {
  return (PROJECTS as readonly string[]).includes(value ?? "") ? value as Project : "";
}

const FDE_SOURCE = "'runlumi.app/fde'";

/** Lead alias `l`: true when the lead belongs to Lumi FDE. */
export const LEAD_IS_FDE = `(l.playbook_key = 'lumi-fde' OR EXISTS (SELECT 1 FROM crm_inbound fi WHERE fi.lead_id = l.id AND fi.source = ${FDE_SOURCE}))`;

/** Opportunity alias `o`: true when the opportunity belongs to Lumi FDE. */
export const OPPORTUNITY_IS_FDE = `(o.playbook_id IN (SELECT id FROM crm_playbooks WHERE playbook_key = 'lumi-fde') OR EXISTS (SELECT 1 FROM crm_lead_records fl JOIN crm_inbound fi ON fi.lead_id = fl.id WHERE fl.converted_opportunity_id = o.id AND fi.source = ${FDE_SOURCE}))`;

/** The WHERE fragment for a project filter, or null for all projects. */
export function projectSql(project: Project | "", isFde: string): string | null {
  if (project === "fde") return isFde;
  if (project === "local") return `NOT ${isFde}`;
  return null;
}

/** The project of one lead (already access-checked by the caller). */
export async function leadProject(db: D1Database, leadId: string): Promise<Project> {
  const row = await db.prepare(`SELECT ${LEAD_IS_FDE} AS fde FROM crm_lead_records l WHERE l.id = ?`).bind(leadId).first<{ fde: number }>();
  return row?.fde ? "fde" : "local";
}

/** The project of one opportunity (already access-checked by the caller). */
export async function opportunityProject(db: D1Database, opportunityId: string): Promise<Project> {
  const row = await db.prepare(`SELECT ${OPPORTUNITY_IS_FDE} AS fde FROM crm_opportunities o WHERE o.id = ?`).bind(opportunityId).first<{ fde: number }>();
  return row?.fde ? "fde" : "local";
}
