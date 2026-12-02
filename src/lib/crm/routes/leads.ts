import { env } from "cloudflare:workers";
import { type Project, leadProject } from "../projects";
import { ConflictError, ForbiddenError } from "../core";
import { type LeadBooking, approveBooking, bookingForLead, rejectBooking } from "../../fde/booking";
import type { AstroGlobal } from "astro";
import { type UsedArea, usedAreas } from "../stats";
import { type OwnerOption, displayNames, ownerOptions } from "../access";
import { latestPlaybooks } from "../config";
import { editableAccounts } from "../directory";
import type { Lang } from "../i18n";
import {
  type ConversionMatches, type Lead, type LeadFilters, type LeadProcess, addLeadNote, assignLead, boardLeads, companyContacts, conversionMatches, convertLead, createLead,
  currentLeadProcess, disqualifyLead, leadEvents, leadProcessVersions, listLeads, loadLead, readLeadFilters, reopenLead, saveLead, saveLeadProcessVersion, setLeadStatus,
} from "../leads";
import { type Ctx, type FormState, context, emptyState, forbidden, handlePost, page } from "../page";
import type { Playbook } from "../playbook";

export type LeadView = "list" | "board";

export interface LeadsProps {
  ctx: Ctx; state: FormState; view: LeadView; filters: LeadFilters; rows: Lead[]; total: number; page: number; pages: number;
  process: LeadProcess; processes: Map<string, LeadProcess>; owners: OwnerOption[]; ownerNames: Record<string, { name: string; active: boolean }>; playbooks: Playbook[];
  /** Provinces and wards these leads use, for the area filter. */
  areas: UsedArea[];
}

/** Statuses and reasons come from the lead process version each lead was created with. */
async function processMap(db: D1Database): Promise<{ current: LeadProcess; map: Map<string, LeadProcess> }> {
  const versions = await leadProcessVersions(db);
  return { current: versions[0], map: new Map(versions.map((item) => [item.id, item])) };
}

export async function leadsRoute(astro: AstroGlobal, lang: Lang): Promise<LeadsProps | Response> {
  const ctx = await context(astro, lang);
  if (ctx instanceof Response) return ctx;
  const posted = await handlePost(astro, ctx, {
    lead_create: async (form) => `${ctx.base}/leads/${await createLead(ctx.db, ctx.contentDb, ctx.actor, form)}`,
    // Board and keyboard alternative: move an open lead to another status from the list.
    lead_status: async (form) => {
      const access = await loadLead(ctx.db, ctx.actor, String(form.get("lead_id") ?? ""));
      const { map } = await processMap(ctx.db);
      await setLeadStatus(ctx.db, ctx.actor, access, map.get(access.lead.process_id) ?? await currentLeadProcess(ctx.db), form);
      return `${astro.url.pathname}${astro.url.search}`;
    },
  });
  if (posted instanceof Response) return posted;
  const view: LeadView = astro.url.searchParams.get("view") === "board" ? "board" : "list";
  const filters = readLeadFilters(astro.url);
  const list = view === "board"
    ? { rows: await boardLeads(ctx.db, ctx.actor, filters), total: 0, page: 1, pages: 1 }
    : await listLeads(ctx.db, ctx.actor, filters, page(astro.url));
  if (view === "board") list.total = list.rows.length;
  const { current, map } = await processMap(ctx.db);
  return {
    ctx, state: posted ?? emptyState, view, filters, ...list, process: current, processes: map, areas: await usedAreas(ctx.db, ctx.actor, "leads"),
    owners: ctx.actor.manager ? await ownerOptions(ctx.db, ctx.contentDb, ctx.actor) : [],
    ownerNames: await displayNames(ctx.contentDb, list.rows.map((row) => row.owner_id ?? "").filter(Boolean)),
    playbooks: (await latestPlaybooks(ctx.db, { activeOnly: true })).filter((item) => item.kind !== "legacy" && item.kind !== "renewal"),
  };
}

export interface LeadProps {
  /** Lumi Local or Lumi FDE (src/lib/crm/projects.ts): shown on the record, never an access boundary. */
  project: Project;
  /** The FDE call booked through runlumi.app/fde, if any; Sales Managers and Admins approve or reject it here. */
  booking: LeadBooking | null;
  ctx: Ctx; state: FormState; lead: Lead; canEdit: boolean; process: LeadProcess; owners: OwnerOption[]; names: Record<string, { name: string; active: boolean }>;
  events: Awaited<ReturnType<typeof leadEvents>>; playbooks: Playbook[]; matches: ConversionMatches;
  convert: boolean; contactsFor: { id: string; name: string; role: string }[]; convertAccount: string; companies: { id: string; name: string; region: string }[];
}

export async function leadRoute(astro: AstroGlobal, lang: Lang, id: string): Promise<LeadProps | Response> {
  const ctx = await context(astro, lang);
  if (ctx instanceof Response) return ctx;
  let access;
  try { access = await loadLead(ctx.db, ctx.actor, id); } catch { return new Response(lang === "vi" ? "Không tìm thấy hồ sơ." : "Record not found.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" } }); }
  const { map } = await processMap(ctx.db);
  const process = map.get(access.lead.process_id) ?? await currentLeadProcess(ctx.db);
  const here = `${ctx.base}/leads/${id}`;
  /** Only team-wide roles review, and only the booking that belongs to this lead. */
  const reviewable = async (form: FormData): Promise<LeadBooking> => {
    if (!ctx.actor.manager) throw new ForbiddenError();
    const booking = await bookingForLead(ctx.db, id);
    if (!booking || booking.id !== String(form.get("booking_id") ?? "")) throw new ConflictError();
    return booking;
  };
  const posted = await handlePost(astro, ctx, {
    lead_save: async (form) => { await saveLead(ctx.db, ctx.actor, access, form); return here; },
    lead_status: async (form) => { await setLeadStatus(ctx.db, ctx.actor, access, process, form); return here; },
    lead_note: async (form) => { await addLeadNote(ctx.db, ctx.actor, access, form); return `${here}#activity`; },
    lead_assign: async (form) => { await assignLead(ctx.db, ctx.contentDb, ctx.actor, access, form); return here; },
    lead_disqualify: async (form) => { await disqualifyLead(ctx.db, ctx.actor, access, process, form); return here; },
    lead_reopen: async (form) => { await reopenLead(ctx.db, ctx.actor, access, await currentLeadProcess(ctx.db), form); return here; },
    lead_convert: async (form) => { await convertLead(ctx.db, ctx.actor, access, form); return `${here}/converted`; },
    // FDE call review (owner, 2026-12-02): nothing is emailed to the person until a manager approves here.
    fde_approve: async (form) => {
      const booking = await reviewable(form);
      const bindings = env as unknown as Env;
      const result = await approveBooking({ db: ctx.db, email: bindings.EMAIL, meetingUrl: bindings.FDE_MEETING_URL }, ctx.actor, booking.id);
      if (!result.ok) throw new ConflictError();
      return `${here}#fde-call`;
    },
    fde_reject: async (form) => {
      const booking = await reviewable(form);
      if (!(await rejectBooking({ db: ctx.db }, ctx.actor, booking.id)).ok) throw new ConflictError();
      return `${here}#fde-call`;
    },
  });
  if (posted instanceof Response) return posted;
  const convert = astro.url.searchParams.has("convert") || (posted?.intent === "lead_convert");
  const convertAccount = posted?.intent === "lead_convert" ? posted.values.account_id ?? "" : (astro.url.searchParams.get("account_id") ?? "");
  const matches = access.canEdit ? await conversionMatches(ctx.db, ctx.actor, access.lead) : { accounts: [], contacts: [] };
  const events = await leadEvents(ctx.db, id);
  const booking = await bookingForLead(ctx.db, id);
  const nameIds = [access.lead.owner_id, access.lead.referrer_id, access.lead.converted_by, booking?.reviewed_by ?? null].filter((value): value is string => !!value);
  return {
    project: await leadProject(ctx.db, id),
    booking,
    ctx, state: posted ?? emptyState, lead: access.lead, canEdit: access.canEdit, process, events, matches, convert, convertAccount,
    owners: ctx.actor.manager ? await ownerOptions(ctx.db, ctx.contentDb, ctx.actor) : [],
    names: await displayNames(ctx.contentDb, nameIds),
    playbooks: (await latestPlaybooks(ctx.db, { activeOnly: true })).filter((item) => item.kind !== "legacy"),
    contactsFor: convert && access.canEdit && convertAccount ? await companyContacts(ctx.db, ctx.actor, convertAccount) : [],
    companies: convert && access.canEdit ? await editableAccounts(ctx.db, ctx.actor) : [],
  };
}

export interface LeadConvertedProps { ctx: Ctx; lead: Lead; account: { id: string; name: string; region: string; created: boolean } | null; contact: { id: string; name: string; role: string; created: boolean } | null; opportunity: { id: string; title: string; stage: string; value: number | null } | null; ownerName: string }

export async function leadConvertedRoute(astro: AstroGlobal, lang: Lang, id: string): Promise<LeadConvertedProps | Response> {
  const ctx = await context(astro, lang);
  if (ctx instanceof Response) return ctx;
  let access;
  try { access = await loadLead(ctx.db, ctx.actor, id); } catch { return new Response(lang === "vi" ? "Không tìm thấy hồ sơ." : "Record not found.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" } }); }
  const lead = access.lead;
  if (lead.state !== "converted") return new Response(null, { status: 303, headers: { Location: `${ctx.base}/leads/${id}`, "Cache-Control": "private, no-store" } });
  // A record created by the conversion carries the conversion's timestamp; an
  // earlier one was reused.
  const accountRow = await ctx.db.prepare("SELECT id, name, region, created_at FROM crm_accounts WHERE id = ?").bind(lead.converted_account_id).first<{ id: string; name: string; region: string | null; created_at: string }>();
  const contactRow = await ctx.db.prepare("SELECT id, name, role, created_at FROM crm_contacts WHERE id = ?").bind(lead.converted_contact_id).first<{ id: string; name: string; role: string; created_at: string }>();
  const account = accountRow ? { id: accountRow.id, name: accountRow.name, region: accountRow.region ?? "", created: accountRow.created_at === lead.converted_at } : null;
  const contact = contactRow ? { id: contactRow.id, name: contactRow.name, role: contactRow.role, created: contactRow.created_at === lead.converted_at } : null;
  const opp = await ctx.db.prepare("SELECT id, title, playbook_id, stage_id, estimated_value_vnd FROM crm_opportunities WHERE id = ?").bind(lead.converted_opportunity_id).first<{ id: string; title: string; playbook_id: string; stage_id: string; estimated_value_vnd: number | null }>();
  let opportunity = null;
  if (opp) {
    const playbook = (await latestPlaybooks(ctx.db)).find((item) => item.id === opp.playbook_id) ?? null;
    const stage = playbook?.def.stages.find((item) => item.id === opp.stage_id);
    opportunity = { id: opp.id, title: opp.title, stage: stage ? (ctx.vi ? stage.vi : stage.en) : opp.stage_id, value: opp.estimated_value_vnd };
  }
  const ownerName = lead.owner_id ? ((await displayNames(ctx.contentDb, [lead.owner_id]))[lead.owner_id]?.name ?? "") : "";
  return { ctx, lead, account, contact, opportunity, ownerName };
}

export interface LeadSettingsProps { ctx: Ctx; state: FormState; versions: LeadProcess[] }

/** Admin (crm.configure): versioned lead statuses and disqualification reasons. */
export async function leadSettingsRoute(astro: AstroGlobal, lang: Lang): Promise<LeadSettingsProps | Response> {
  const ctx = await context(astro, lang);
  if (ctx instanceof Response) return ctx;
  if (!ctx.actor.configure) return forbidden(lang);
  const posted = await handlePost(astro, ctx, {
    lead_process: async (form) => { await saveLeadProcessVersion(ctx.db, ctx.actor, form); return astro.url.pathname; },
  });
  if (posted instanceof Response) return posted;
  return { ctx, state: posted ?? emptyState, versions: await leadProcessVersions(ctx.db) };
}
