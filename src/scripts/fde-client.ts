// Browser enhancements for /fde: the open-time picker, in-place submission of
// the booking form, and the savings calculator. Everything here is optional:
// without JavaScript the form posts to /fde/book and the calculator shows its
// worked example.
import { reportFdeLead } from "../lib/fde/analytics";

interface SlotJson { start: string; date: string; time: string }
interface BookJson { ok: boolean; when?: string; email?: string; invite?: "sent" | "failed"; errors?: Record<string, string>; copy?: Record<string, string> }

const ZONE = "Asia/Ho_Chi_Minh";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, text?: string): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  if (text !== undefined) node.textContent = text;
  return node;
}

/** appendChild for several nodes (Worker types shadow DOM `append`). */
function add(parent: HTMLElement, ...children: HTMLElement[]): void {
  for (const child of children) parent.appendChild(child);
}

function fields(root: HTMLElement): (HTMLInputElement | HTMLSelectElement)[] {
  return [...root.querySelectorAll("input, select")] as (HTMLInputElement | HTMLSelectElement)[];
}

function dayLabel(date: string, lang: string): { weekday: string; day: string } {
  const at = new Date(`${date}T05:00:00Z`);
  const locale = lang === "vi" ? "vi-VN" : "en-GB";
  return {
    weekday: new Intl.DateTimeFormat(locale, { timeZone: ZONE, weekday: "short" }).format(at),
    day: new Intl.DateTimeFormat(locale, { timeZone: ZONE, day: "numeric", month: "short" }).format(at),
  };
}

function setupPicker(form: HTMLFormElement): { refresh: () => Promise<void> } {
  const lang = form.dataset.lang ?? "en";
  const picker = form.querySelector<HTMLElement>("[data-picker]")!;
  const manual = form.querySelector<HTMLElement>("[data-manual]")!;
  const status = form.querySelector<HTMLElement>("[data-picker-status]")!;
  const days = form.querySelector<HTMLElement>("[data-days]")!;
  const times = form.querySelector<HTMLElement>("[data-times]")!;
  const chosen = form.querySelector<HTMLElement>("[data-chosen]")!;
  const slotInput = form.querySelector<HTMLInputElement>("[data-slot-input]")!;
  const noSlots = form.querySelector<HTMLElement>("[data-no-slots]")!;
  const texts = JSON.parse(form.dataset.texts ?? "{}") as Record<string, string>;
  let byDay = new Map<string, SlotJson[]>();

  const select = (slot: SlotJson) => {
    slotInput.value = slot.start;
    times.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.start === slot.start)));
    const { weekday, day } = dayLabel(slot.date, lang);
    chosen.hidden = false;
    chosen.textContent = `${texts.chosen ?? ""}: ${weekday} ${day}, ${slot.time} (GMT+7)`;
    form.querySelector<HTMLElement>('[data-error-for="slot"]')!.hidden = true;
  };
  const showDay = (date: string) => {
    days.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.date === date)));
    times.replaceChildren(...(byDay.get(date) ?? []).map((slot) => {
      const button = el("button", { type: "button", className: "fde-time" }, slot.time);
      button.dataset.start = slot.start;
      button.setAttribute("aria-pressed", String(slotInput.value === slot.start));
      button.addEventListener("click", () => select(slot));
      return button;
    }));
  };
  const refresh = async () => {
    picker.hidden = false;
    status.hidden = false;
    try {
      const response = await fetch("/api/fde/availability", { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json() as { slots: SlotJson[] };
      byDay = new Map();
      for (const slot of data.slots) byDay.set(slot.date, [...(byDay.get(slot.date) ?? []), slot]);
      if (!data.slots.length) { picker.hidden = true; noSlots.hidden = false; manual.hidden = true; return; }
      manual.hidden = true;
      fields(manual).forEach((field) => { field.value = ""; field.disabled = true; });
      status.hidden = true;
      days.replaceChildren(...[...byDay.keys()].map((date) => {
        const { weekday, day } = dayLabel(date, lang);
        const button = el("button", { type: "button", className: "fde-day" });
        button.dataset.date = date;
        add(button, el("span", { className: "fde-day-week" }, weekday), el("span", { className: "fde-day-date" }, day), el("span", { className: "fde-day-count" }, `${byDay.get(date)!.length} ${texts.open ?? ""}`.trim()));
        button.addEventListener("click", () => showDay(date));
        return button;
      }));
      const keep = slotInput.value && [...byDay.values()].flat().find((slot) => slot.start === slotInput.value);
      if (keep) { showDay(keep.date); select(keep); } else { slotInput.value = ""; chosen.hidden = true; showDay([...byDay.keys()][0]); }
    } catch {
      picker.hidden = true;
      manual.hidden = false;
      fields(manual).forEach((field) => { field.disabled = false; });
      const hint = manual.querySelector<HTMLElement>(".fde-hint");
      if (hint && texts.loadFailed) hint.textContent = texts.loadFailed;
    }
  };
  return { refresh };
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
    if (input) { input.setAttribute("aria-invalid", "true"); first ??= input; }
    if (field === "slot") first ??= form.querySelector<HTMLElement>(".fde-day, .fde-time, #bk-date");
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
  if (data.invite === "failed" && copy.inviteFailed) add(panel, el("p", { className: "fde-result-warn" }, copy.inviteFailed));
  add(panel, el("p", { className: "fde-hint" }, copy.reminders ?? ""));
  form.replaceWith(panel);
  panel.focus();
}

export function initBookingForms(): void {
  document.querySelectorAll<HTMLFormElement>("form[data-fde-form]").forEach((form) => {
    const picker = setupPicker(form);
    // Open times are fetched only when the form is close to view, so the first
    // paint never waits on the availability request and visitors who never
    // reach the form cost no Worker or D1 call. Until then the date and time
    // fields (the no-JavaScript path) stay usable.
    whenNear(form, () => void picker.refresh());
    const submit = form.querySelector<HTMLButtonElement>("[data-submit]")!;
    const idle = submit.textContent ?? "";
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      submit.disabled = true;
      submit.textContent = submit.dataset.busy ?? idle;
      try {
        const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        const data = await response.json() as BookJson;
        if (data.ok) { showResult(form, data); reportFdeLead(form.dataset.lang === "vi" ? "vi" : "en", "in_page"); return; }
        showErrors(form, data.errors ?? {}, data.copy ?? {});
        if (data.errors?.slot) await picker.refresh();
      } catch {
        const copy = JSON.parse(form.dataset.errors ?? "{}") as Record<string, string>;
        showErrors(form, {}, { form: copy.server ?? "" });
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

/** Runs `start` once when `node` comes within about 1.5 screens of view, or on first interaction with it. */
function whenNear(node: HTMLElement, start: () => void): void {
  let started = false;
  const run = () => { if (started) return; started = true; observer?.disconnect(); start(); };
  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) run(); }, { rootMargin: "150% 0px" })
    : undefined;
  if (!observer) { run(); return; }
  observer.observe(node);
  node.addEventListener("focusin", run, { once: true });
  node.addEventListener("pointerdown", run, { once: true });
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
