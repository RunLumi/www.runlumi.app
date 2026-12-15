// Browser enhancements for /fde: in-place submission of the booking form, its
// Google Analytics funnel (no personal data), and the savings calculator.
// Everything here is optional: without JavaScript the form posts to /fde/book
// and the calculator shows its worked example. The open-time picker was
// removed on 2026-12-03: the CRM team agrees the time by phone or Zalo.
import { FDE_FUNNEL_EVENTS, type FdeFormPage, type FdeFunnelField, errorFieldsParam, formPageOf, isFunnelField, reportFdeFunnel, reportFdeLead, serviceParam } from "../lib/fde/analytics";
import type { FdeLocale } from "../data/fde";
import { type FieldValues, fieldErrors } from "../lib/fde/form-rules";
import { type Attribution, ATTRIBUTION_STORAGE_KEY, captureAttribution, chooseAttribution } from "../lib/fde/attribution";
import { fieldMessage } from "../lib/fde/messages";
import { TURNSTILE_ACTION, TURNSTILE_FIELD } from "../lib/fde/turnstile";

interface BookJson { ok: boolean; email?: string; errors?: Record<string, string>; copy?: Record<string, string> }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, text?: string): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  if (text !== undefined) node.textContent = text;
  return node;
}

/** appendChild for several nodes (Worker types shadow DOM `append`). */
function add(parent: HTMLElement, ...children: HTMLElement[]): void {
  for (const child of children) parent.appendChild(child);
}

function showErrors(form: HTMLFormElement, errors: Record<string, string>, copy: Record<string, string>) {
  form.querySelectorAll<HTMLElement>("[data-error-for]").forEach((node) => { node.hidden = true; });
  form.querySelectorAll("[aria-invalid]").forEach((node) => node.removeAttribute("aria-invalid"));
  let first: HTMLElement | null = null;
  for (const [field, message] of Object.entries(copy)) {
    if (field === "form") continue;
    const node = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    if (node) { node.textContent = message; node.hidden = false; }
    const input = form.querySelector<HTMLElement>(`[name="${field}"]:not([type="hidden"])`);
    const fold = input?.closest("details");
    if (fold) fold.setAttribute("open", "");
    if (!input) continue;
    // Task cards are radios: the group carries the invalid state.
    (input instanceof HTMLInputElement && input.type === "radio" ? input.closest("fieldset") ?? input : input).setAttribute("aria-invalid", "true");
    // Focus the topmost invalid field, whatever order the errors came in.
    if (!first || first.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_PRECEDING) first = input;
  }
  const alert = form.querySelector<HTMLElement>("[data-form-alert]")!;
  alert.textContent = copy.form ?? copy.summary ?? "";
  alert.hidden = !alert.textContent;
  (first ?? alert).focus?.();
  if (!first) alert.scrollIntoView({ block: "center" });
  void errors;
}

function showResult(form: HTMLFormElement, data: BookJson) {
  const copy = data.copy ?? {};
  const panel = el("section", { className: "fde-result sheet", tabIndex: -1 });
  panel.setAttribute("aria-live", "polite");
  const mark = el("p", { className: "fde-result-mark" }, "✓");
  mark.setAttribute("aria-hidden", "true");
  add(panel, mark, el("h3", {}, copy.title ?? ""), el("p", { className: "fde-result-lead" }, copy.lead ?? ""));
  add(panel, el("p", { className: "fde-hint" }, copy.reminders ?? ""));
  form.replaceWith(panel);
  panel.focus();
}

/**
 * The form funnel: view, start, each field filled once, submit, server
 * errors, and leaving the page after starting without a successful
 * submission (with the last field touched). Field names and error codes only.
 */
function trackFunnel(form: HTMLFormElement, lang: FdeLocale, page: FdeFormPage): { submitted: () => void; refused: (errors: Record<string, string>, source: ErrorSource) => void; done: () => void } {
  // fde_service: the task card chosen so far (a fixed value, never the "Việc khác" text).
  const chosen = () => serviceParam(form.querySelector<HTMLInputElement>('input[name="service"]:checked')?.value);
  const send = (name: (typeof FDE_FUNNEL_EVENTS)[keyof typeof FDE_FUNNEL_EVENTS], params: Record<string, string | number> = {}) => {
    const service = chosen();
    return reportFdeFunnel(name, lang, { form_page: page, ...(service ? { fde_service: service } : {}), ...params });
  };
  const filled = new Set<FdeFunnelField>();
  let started = false;
  let finished = false;
  let last = "";
  const filledParams = () => ({ filled_fields: [...filled].join(","), filled_count: filled.size });
  const nameOf = (target: EventTarget | null) => (target instanceof HTMLElement ? target.getAttribute("name") ?? "" : "");
  const hasValue = (field: Element) => field instanceof HTMLInputElement && (field.type === "checkbox" || field.type === "radio") ? field.checked : (field as HTMLInputElement).value.trim() !== "";
  const start = () => { if (started) return; started = true; send(FDE_FUNNEL_EVENTS.start); };
  const note = (event: Event) => {
    const name = nameOf(event.target);
    if (!isFunnelField(name)) return;
    start();
    last = name;
    if (!filled.has(name) && hasValue(event.target as Element)) { filled.add(name); send(FDE_FUNNEL_EVENTS.field, { field_name: name, filled_count: filled.size }); }
  };
  form.addEventListener("focusin", (event) => { const name = nameOf(event.target); if (isFunnelField(name)) { start(); last = name; } });
  form.addEventListener("change", note);
  form.addEventListener("focusout", note);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); send(FDE_FUNNEL_EVENTS.view); }
    }, { threshold: 0.5 });
    observer.observe(form);
  }
  const leave = () => {
    if (!started || finished) return;
    finished = true;
    send(FDE_FUNNEL_EVENTS.abandon, { last_field: last, ...filledParams() });
  };
  window.addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") leave(); });
  return {
    submitted: () => send(FDE_FUNNEL_EVENTS.submit, filledParams()),
    refused: (errors, source) => send(FDE_FUNNEL_EVENTS.error, { error_fields: errorFieldsParam(errors), error_count: Object.keys(errors).length, error_source: source }),
    done: () => { finished = true; },
  };
}

/**
 * Where a refusal came from: the page's own check before sending ("client"),
 * the server's answer ("server"), an answer that was not the form's JSON
 * ("http", e.g. a proxy or firewall page) or no answer at all ("network").
 */
type ErrorSource = "client" | "server" | "http" | "network";

/** The answers as the server reads them (src/lib/fde/booking.ts parseBooking): trimmed, spaces collapsed. */
function readValues(form: HTMLFormElement): FieldValues {
  const data = new FormData(form);
  const text = (name: string, max: number) => String(data.get(name) ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max);
  return {
    service: text("service", 20), company: text("company", 200).replace(/\s+/g, " ").trim(), email: text("email", 254).toLowerCase(), phone: text("phone", 40),
    task: text("task", 1000), headcount: text("headcount", 20), budget: text("budget", 20), consent: data.get("consent") === "yes",
  };
}

/** Notes where this visit came from (ad click, utm tags, referring site) and keeps it 30 days; see src/lib/fde/attribution.ts. */
function noteAttribution(): Attribution | null {
  const now = new Date();
  let stored: Attribution | null = null;
  try { stored = JSON.parse(localStorage.getItem(ATTRIBUTION_STORAGE_KEY) ?? "null") as Attribution | null; } catch { stored = null; }
  const landed = captureAttribution(location.search, document.referrer, location.pathname, location.hostname, now);
  const kept = chooseAttribution(stored, landed, now);
  try { if (kept && kept !== stored) localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(kept)); } catch { /* storage blocked: the form still sends this visit's source */ }
  return kept;
}

// ------------------------------------------------------------- Turnstile
//
// Cloudflare Turnstile (owner, 2026-12-14; src/lib/fde/turnstile.ts), managed
// widget shown only when Cloudflare needs a click ("interaction-only"): the
// script loads on the first touch of the form and the check runs when a
// complete form is sent. Most visitors see nothing. If Cloudflare asks for a
// click, the box appears above the send button and the send waits for it.
// If there is no answer in time (script blocked, in-app browser, slow
// network), the form is sent without a token and the server saves the
// request as unverified: a real visitor is never stopped here.

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string | null | undefined;
  execute(widget: string): void;
  reset(widget: string): void;
}
const TURNSTILE_SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** How long a send waits for the silent check before going without it. */
const TURNSTILE_WAIT_MS = 4000;
/** How long it waits once Cloudflare has asked the visitor to click. */
const TURNSTILE_CLICK_WAIT_MS = 60_000;
const turnstileApi = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile ?? null;
let turnstileScript: Promise<TurnstileApi | null> | null = null;

function loadTurnstile(): Promise<TurnstileApi | null> {
  turnstileScript ??= new Promise((resolve) => {
    if (turnstileApi()) { resolve(turnstileApi()); return; }
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT;
    script.onload = () => resolve(turnstileApi());
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
  return turnstileScript;
}

/** One form's widget: `warm` loads it, `token` runs the check and gives "" when there is no answer in time. */
function formTurnstile(form: HTMLFormElement): { warm: () => void; token: () => Promise<string> } {
  const sitekey = form.dataset.turnstileSitekey ?? "";
  const box = form.querySelector<HTMLElement>("[data-turnstile]");
  if (!sitekey || !box) return { warm: () => {}, token: async () => "" };
  let pending: ((token: string) => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => settle(""), ms); };
  const settle = (token: string) => { clearTimeout(timer); const done = pending; pending = null; done?.(token); };
  let used = false;
  let widget: Promise<{ api: TurnstileApi; id: string } | null> | null = null;
  const mount = () => widget ??= loadTurnstile().then((api) => {
    if (!api) return null;
    try {
      const id = api.render(box, {
        sitekey, action: TURNSTILE_ACTION, execution: "execute", appearance: "interaction-only", "response-field": false,
        language: form.dataset.lang === "vi" ? "vi" : "en",
        callback: (token: string) => settle(token),
        "error-callback": () => { settle(""); return true; },
        "timeout-callback": () => settle(""),
        // Cloudflare wants a click: show the box and give the visitor time.
        "before-interactive-callback": () => { box.classList.add("is-visible"); if (pending) wait(TURNSTILE_CLICK_WAIT_MS); },
        "after-interactive-callback": () => box.classList.remove("is-visible"),
      });
      return id ? { api, id } : null;
    } catch {
      return null;
    }
  });
  return {
    warm: () => { void mount(); },
    token: () => new Promise<string>((resolve) => {
      pending = resolve;
      wait(box.classList.contains("is-visible") ? TURNSTILE_CLICK_WAIT_MS : TURNSTILE_WAIT_MS);
      void mount().then((ready) => {
        if (!ready) { settle(""); return; }
        try {
          // A token is good for one send: a second attempt needs a fresh check.
          if (used) ready.api.reset(ready.id);
          used = true;
          ready.api.execute(ready.id);
        } catch {
          settle("");
        }
      });
    }),
  };
}

export function initBookingForms(): void {
  const attribution = noteAttribution();
  document.querySelectorAll<HTMLFormElement>("form[data-fde-form]").forEach((form) => {
    const lang: FdeLocale = form.dataset.lang === "vi" ? "vi" : "en";
    const page = formPageOf(form.dataset.formPage);
    const funnel = trackFunnel(form, lang, page);
    const turnstile = formTurnstile(form);
    form.addEventListener("focusin", () => turnstile.warm(), { once: true });
    const source = form.querySelector<HTMLInputElement>("[data-attribution]");
    if (source && attribution) source.value = JSON.stringify(attribution);
    // "Việc khác": its field opens inside the card, is required while chosen, and is not sent otherwise.
    const otherCard = form.querySelector<HTMLElement>("[data-choice-other]");
    const otherInput = form.querySelector<HTMLInputElement>("[data-other-input]");
    const otherRadio = otherCard?.querySelector<HTMLInputElement>('input[type="radio"]') ?? null;
    const syncOther = (focus: boolean) => {
      if (!otherCard || !otherInput || !otherRadio) return;
      const open = otherRadio.checked;
      otherCard.classList.toggle("is-open", open);
      otherInput.disabled = !open;
      otherInput.required = open;
      // After the click finishes: the label hands focus to its radio first.
      if (open && focus) setTimeout(() => otherInput.focus(), 0);
      if (!open) {
        otherInput.removeAttribute("aria-invalid");
        const note = form.querySelector<HTMLElement>('[data-error-for="task"]');
        if (note) note.hidden = true;
      }
    };
    syncOther(false);
    form.addEventListener("change", (event) => { if (event.target instanceof HTMLInputElement && event.target.name === "service") syncOther(true); });
    form.addEventListener("fde-service-picked", () => syncOther(false));
    // The card's padding and radio dot belong to the card, not its label: a tap there chooses it too.
    otherCard?.addEventListener("click", (event) => {
      if (!otherRadio || otherRadio.checked || event.target === otherInput) return;
      otherRadio.checked = true;
      otherRadio.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const submit = form.querySelector<HTMLButtonElement>("[data-submit]")!;
    const idle = submit.textContent ?? "";
    const strings = JSON.parse(form.dataset.errors ?? "{}") as Record<string, string>;
    const messages = (errors: Record<string, string>) => {
      const copy: Record<string, string> = {};
      for (const [field, code] of Object.entries(errors)) copy[field] = fieldMessage(strings, field, code);
      copy.summary = strings.summary ?? "";
      return copy;
    };
    let attempted = false;
    // After a refused attempt, a field's message goes away as soon as its answer is fixed.
    const recheck = (event: Event) => {
      if (!attempted || !(event.target instanceof HTMLElement)) return;
      const name = event.target.getAttribute("name") ?? "";
      const node = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
      if (!node || node.hidden) return;
      if (!(fieldErrors(readValues(form)) as Record<string, string>)[name]) {
        node.hidden = true;
        form.querySelectorAll(`[name="${name}"]`).forEach((field) => field.removeAttribute("aria-invalid"));
        node.closest("fieldset")?.removeAttribute("aria-invalid");
        if (!form.querySelector("[data-error-for]:not([hidden])")) { const alert = form.querySelector<HTMLElement>("[data-form-alert]"); if (alert) alert.hidden = true; }
      }
    };
    form.addEventListener("input", recheck);
    form.addEventListener("change", recheck);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      funnel.submitted();
      attempted = true;
      const local = fieldErrors(readValues(form)) as Record<string, string>;
      if (Object.keys(local).length) { funnel.refused(local, "client"); showErrors(form, local, messages(local)); return; }
      submit.disabled = true;
      submit.textContent = submit.dataset.busy ?? idle;
      try {
        const body = new FormData(form);
        const token = await turnstile.token();
        if (token) body.set(TURNSTILE_FIELD, token);
        let response: Response;
        try {
          response = await fetch(form.action, { method: "POST", body, headers: { Accept: "application/json" }, credentials: "same-origin" });
        } catch {
          funnel.refused({ form: "network" }, "network");
          showErrors(form, {}, { form: strings.server ?? "" });
          return;
        }
        const data = (response.headers.get("content-type") ?? "").includes("application/json") ? await response.json().catch(() => null) as BookJson | null : null;
        if (!data) {
          funnel.refused({ form: `http_${response.status}` }, "http");
          showErrors(form, {}, { form: strings.server ?? "" });
          return;
        }
        if (data.ok) { funnel.done(); showResult(form, data); reportFdeLead(lang, "in_page", undefined, page, readValues(form).service); return; }
        funnel.refused(data.errors ?? {}, "server");
        showErrors(form, data.errors ?? {}, data.copy ?? {});
      } finally {
        if (form.isConnected) { submit.disabled = false; submit.textContent = idle; }
      }
    });
  });
}

/** The savings calculator: hours = cases × (before − after) ÷ 60; cost = hours × cost per hour. */
export function initCalculators(): void {
  document.querySelectorAll<HTMLElement>("[data-calc]").forEach((root) => {
    const locale = root.dataset.lang === "vi" ? "vi-VN" : "en-GB";
    const read = (name: string) => {
      const field = root.querySelector<HTMLInputElement>(`[name="${name}"]`);
      const raw = field?.dataset.moneyInput !== undefined ? (field?.value ?? "").replace(/\D/g, "") : (field?.value ?? "0");
      return Math.max(0, Number(raw) || 0);
    };
    const hoursOut = root.querySelector<HTMLElement>("[data-calc-hours]")!;
    const moneyOut = root.querySelector<HTMLElement>("[data-calc-money]")!;
    const yearOut = root.querySelector<HTMLElement>("[data-calc-year]")!;
    const year = root.dataset.year ?? "";
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    const money = new Intl.NumberFormat(locale, { style: "currency", currency: "VND", maximumFractionDigits: 0 });
    const update = () => {
      const hours = Math.max(0, read("cases") * (read("before") - read("after")) / 60);
      const round = (value: number) => Math.round(value / 1000) * 1000;
      const saved = round(hours * read("cost"));
      const yearly = round(hours * read("cost") * 12);
      hoursOut.textContent = `~${number.format(Math.round(hours))}`;
      moneyOut.textContent = money.format(saved);
      yearOut.textContent = `${money.format(yearly)} ${year}`;
      const before = read("before"), after = read("after"), longest = Math.max(before, after, 0.0001);
      const perCase = root.dataset.perCase ?? "";
      const bar = (selector: string, value: number) => {
        root.querySelector<HTMLElement>(`[data-bar-${selector}]`)?.style.setProperty("--w", String(value / longest));
        const label = root.querySelector<HTMLElement>(`[data-bar-${selector}-n]`);
        if (label) label.textContent = `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)} ${perCase}`;
      };
      bar("before", before);
      bar("after", after);
    };
    root.querySelectorAll("input").forEach((input) => input.addEventListener("input", update));
    root.querySelectorAll<HTMLInputElement>("[data-money-input]").forEach((input) => input.addEventListener("blur", () => {
      const digits = input.value.replace(/\D/g, "");
      input.value = digits ? new Intl.NumberFormat(locale).format(Number(digits)) : "";
    }));
    update();
  });
}

/** Phone-only "Book" bar: hidden while the hero button, the form or the footer is on screen (so it never covers the footer's links). */
export function initStickyCta(): void {
  const bar = document.querySelector<HTMLElement>("[data-sticky-cta]");
  const targets = [document.querySelector(".fde-hero .button"), document.getElementById("book"), document.querySelector(".company-footer")].filter((node): node is HTMLElement => !!node);
  if (!bar || !targets.length || !("IntersectionObserver" in window)) return;
  const visible = new Set<Element>();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) { if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target); }
    bar.classList.toggle("is-hidden", visible.size > 0);
  });
  targets.forEach((target) => observer.observe(target));
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Keyboard focus scrolls at once: with the site's smooth scrolling, each Tab
 * would start a glide and the focused control would arrive after the ring.
 * A pointer click (an anchor link) brings the smooth scroll back.
 */
export function initFocusScroll(): void {
  const root = document.documentElement;
  window.addEventListener("keydown", (event) => { if (event.key === "Tab") root.style.scrollBehavior = "auto"; }, { capture: true });
  window.addEventListener("pointerdown", () => root.style.removeProperty("scroll-behavior"), { capture: true, passive: true });
}

/**
 * "Ask about this task" on a workflow card: the link still jumps to the form (#book);
 * with JavaScript it also ticks that task card, so the person only adds a number.
 */
export function initServicePick(): void {
  document.querySelectorAll<HTMLAnchorElement>("[data-pick-service]").forEach((link) => {
    link.addEventListener("click", () => {
      const value = link.dataset.pickService ?? "";
      if (!/^[a-z_]+$/.test(value)) return;
      const radio = document.querySelector<HTMLInputElement>(`#book input[name="service"][value="${value}"]`);
      if (!radio) return;
      // No change event: picking from a card is not "starting the form" in the funnel.
      radio.checked = true;
      const form = radio.closest<HTMLElement>("form");
      form?.dispatchEvent(new CustomEvent("fde-service-picked"));
      const note = form?.querySelector<HTMLElement>('[data-error-for="service"]');
      if (!form || !note || note.hidden) return;
      note.hidden = true;
      radio.closest("fieldset")?.removeAttribute("aria-invalid");
      if (!form.querySelector("[data-error-for]:not([hidden])")) { const alert = form.querySelector<HTMLElement>("[data-form-alert]"); if (alert) alert.hidden = true; }
    });
  });
}

/**
 * Hero agent run: the steps appear in quick succession once, on load, when the
 * sheet is on the first screen (the hero's entrance). Further down (a phone) it
 * rests complete, since nothing moves just because the page scrolled; its button
 * plays it on request, then offers Replay.
 */
export function initAgentRun(): void {
  document.querySelectorAll<HTMLElement>("[data-agent]").forEach((root) => {
    if (reducedMotion()) return;
    const replay = root.querySelector<HTMLButtonElement>("[data-agent-replay]");
    const steps = root.querySelectorAll("[data-step]").length;
    let timer = 0;
    const play = () => {
      window.clearTimeout(timer);
      root.classList.remove("is-playing");
      void root.offsetWidth; // restart the CSS animations
      root.classList.add("is-armed", "is-playing");
      if (replay) { replay.hidden = true; replay.textContent = replay.dataset.labelReplay ?? replay.textContent; }
      timer = window.setTimeout(() => { if (replay) replay.hidden = false; }, steps * 120 + 400);
    };
    root.classList.add("is-ready");
    replay?.addEventListener("click", play);
    if (root.getBoundingClientRect().top < window.innerHeight) play();
    else if (replay) replay.hidden = false;
  });
}
