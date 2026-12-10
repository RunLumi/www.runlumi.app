import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fdeRequestContent, fdeRequestRoutes } from "../src/data/fde-request.ts";
import { fdeClients, lumiClients, otherClientCount, otherClientsLabel } from "../src/data/fde-clients.ts";

test("the Ads request page opens on the form, stays out of search and links both languages", () => {
  const page = readFileSync("src/components/fde/FdeRequestPage.astro", "utf8");
  assert.match(page, /<FdeShell[^>]*\bnoIndex\b[^>]*current="request"/, "noindex, and the header's book button stays on this page");
  assert.match(readFileSync("src/components/fde/FdeShell.astro", "utf8"), /current === "request" \? "#book"/);
  assert.ok(page.indexOf("<BookingForm") < page.indexOf("<aside"), "the form comes before the trust column");
  assert.match(page, /alternateEnPath=\{fdeRequestRoutes\.en\} alternateViPath=\{fdeRequestRoutes\.vi\}/);
  assert.match(readFileSync("src/pages/fde/request.astro", "utf8"), /FdeRequestPage lang="en"/);
  assert.match(readFileSync("src/pages/vi/fde/request.astro", "utf8"), /FdeRequestPage lang="vi"/);
  assert.deepEqual(fdeRequestRoutes, { en: "/fde/request", vi: "/vi/fde/request" });
  const sitemap = readFileSync("src/pages/sitemap.xml.ts", "utf8");
  assert.doesNotMatch(sitemap, /fdeRequestRoutes/, "a noindex page is not listed in the sitemap");
  for (const lang of ["en", "vi"] as const) assert.equal(fdeRequestContent[lang].next.steps.length, 3);
});

test("request page: only Lumi's own clients as logos, the rest as a count; /fde strip unchanged", () => {
  assert.deepEqual(lumiClients.map((client) => client.name), ["BAGA", "HotPrint", "VICHEM", "PrintUp"]);
  assert.equal(otherClientCount, fdeClients.length - 4);
  assert.equal(otherClientsLabel, "20+", "owner-set count, 2026-12-08");
  const wall = readFileSync("src/components/fde/ClientWall.astro", "utf8");
  assert.match(wall, /const lumiOnly = variant === "tiles"/);
  assert.match(readFileSync("src/components/fde/FdePage.astro", "utf8"), /<ClientWall variant="strip" label=\{c\.strip\.label\} limit=\{12\} \/>/);
  assert.match(wall, /lumiOnly \? lumiClients\.filter\(sharp\) : fdeClients/);
});

test("form (2026-12-10): tasks as cards, sticky submit on phones, short consent", async () => {
  const { fdeFormContent } = await import("../src/data/fde-form.ts");
  const { SERVICES } = await import("../src/lib/fde/qualify.ts");
  const { CONSENT_VERSION } = await import("../src/lib/fde/booking.ts");
  const form = readFileSync("src/components/fde/BookingForm.astro", "utf8");
  assert.doesNotMatch(form, /<select/, "no dropdown: every task is visible");
  assert.match(form, /<fieldset class="fde-field fde-choice" role="radiogroup"/);
  assert.match(form, /type="radio" name="service"/);
  for (const lang of ["en", "vi"] as const) {
    const f = fdeFormContent[lang].form;
    assert.deepEqual(f.serviceOptions.map(([value]) => value), [...SERVICES], `${lang}: one card per service, same order`);
    for (const [, title, hint] of f.serviceOptions) assert.ok(title && hint && title.length <= 16, `${lang}: short title + one line of detail`);
  }
  assert.equal(fdeFormContent.vi.form.consent, "Tôi đồng ý để Lumi liên hệ về yêu cầu này.");
  assert.equal(fdeFormContent.en.form.consent, "I agree that Lumi may contact me about this request.");
  assert.equal(CONSENT_VERSION, "fde-2026-12-10", "a new consent text gets a new version");
  const css = readFileSync("src/styles/fde.css", "utf8");
  assert.match(css, /@media \(max-width: 600px\) \{\n {2}\.fde-form \.fde-submit \{ position: sticky; bottom: 0;/);
  assert.ok(form.indexOf('class="fde-submit"') < form.indexOf('class="fde-assure"'), "only the button sticks; the promises sit below it");
  const client = readFileSync("src/scripts/fde-client.ts", "utf8");
  assert.match(client, /field\.type === "radio"\) \? field\.checked/, "a task card counts as filled only when ticked");
  assert.match(client, /#book input\[name="service"\]\[value=/, "'Ask about this task' ticks the card");
});
