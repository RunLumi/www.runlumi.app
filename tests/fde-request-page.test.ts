import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fdeRequestContent, fdeRequestRoutes } from "../src/data/fde-request.ts";
import { fdeClients, lumiClients, otherClientCount } from "../src/data/fde-clients.ts";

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

test("request page and /fde strip: only Lumi's own clients as logos, the rest as a count", () => {
  assert.deepEqual(lumiClients.map((client) => client.name), ["BAGA", "HotPrint", "VICHEM", "PrintUp"]);
  assert.equal(otherClientCount, fdeClients.length - 4);
  const wall = readFileSync("src/components/fde/ClientWall.astro", "utf8");
  assert.match(wall, /const lumiOnly = variant !== "grid"/);
  assert.match(wall, /lumiOnly \? lumiClients\.filter\(sharp\) : fdeClients/);
});
