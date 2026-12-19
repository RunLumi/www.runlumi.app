import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// @ts-expect-error plain ESM script without types
import { INDEXNOW_KEY, buildPayloads, keyFileMatches, locsFromSitemap, sitemapsFromRobots, urlsForHost } from "../scripts/indexnow.mjs";

test("the IndexNow key file is published at the site root and holds the key", () => {
  assert.match(INDEXNOW_KEY, /^[a-f0-9]{32}$/);
  assert.ok(keyFileMatches());
});

test("reads every Sitemap line from robots.txt", () => {
  const robots = readFileSync("public/robots.txt", "utf8");
  const sitemaps = sitemapsFromRobots(robots);
  assert.ok(sitemaps.includes("https://runlumi.app/sitemap.xml"));
  assert.ok(sitemaps.includes("https://runlumi.app/games/sitemap.xml"));
});

test("decodes <loc> entries", () => {
  const xml = '<urlset><url><loc>https://runlumi.app/a?x=1&amp;y=2</loc></url><url><loc> https://runlumi.app/vi </loc></url></urlset>';
  assert.deepEqual(locsFromSitemap(xml), ["https://runlumi.app/a?x=1&y=2", "https://runlumi.app/vi"]);
});

test("keeps only unique https URLs on runlumi.app", () => {
  assert.deepEqual(
    urlsForHost([
      "https://runlumi.app/",
      "https://runlumi.app/",
      "https://www.runlumi.app/blog",
      "https://phieuluong.runlumi.app/",
      "http://runlumi.app/jobs",
      "not a url",
      "https://runlumi.app/games/x",
    ]),
    ["https://runlumi.app/", "https://runlumi.app/games/x"],
  );
});

test("splits submissions into IndexNow-sized batches with the key location", () => {
  const urls = Array.from({ length: 5 }, (_, i) => `https://runlumi.app/p${i}`);
  const payloads = buildPayloads(urls, { max: 2 });
  assert.equal(payloads.length, 3);
  assert.deepEqual(payloads[2].urlList, ["https://runlumi.app/p4"]);
  assert.equal(payloads[0].host, "runlumi.app");
  assert.equal(payloads[0].keyLocation, `https://runlumi.app/${INDEXNOW_KEY}.txt`);
});
