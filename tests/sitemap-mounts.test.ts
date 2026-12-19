import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

// /apps and /games are separate Workers on runlumi.app. Crawlers read robots.txt only at the
// host root, so the root robots.txt and sitemap must point at both.
test("robots.txt lists the sitemap of every Worker mounted on the domain", () => {
  const robots = readFileSync("public/robots.txt", "utf8");
  for (const mount of ["", "/mac-apps", "/apps", "/games"]) {
    assert.match(robots, new RegExp(`^Sitemap: https://runlumi\\.app${mount}/sitemap\\.xml$`, "m"));
  }
});

test("the root sitemap merges the /apps and /games sitemaps", () => {
  const sitemap = readFileSync("src/pages/sitemap.xml.ts", "utf8");
  assert.match(sitemap, /mountedSitemaps = \["\/apps", "\/games"\]/);
});

test("llms.txt points AI readers at the games catalog", () => {
  const llms = readFileSync("public/llms.txt", "utf8");
  assert.match(llms, /https:\/\/runlumi\.app\/games\/llms\.txt/);
});
