import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

// /apps and /games are separate Workers on runlumi.app. Crawlers read robots.txt only at the
// host root, so the root robots.txt and sitemap must point at both.
test("robots.txt lists the sitemap of every Worker mounted on the domain", () => {
  const robots = readFileSync("public/robots.txt", "utf8");
  for (const mount of ["", "/mac-apps", "/apps", "/games", "/webgames", "/webapps", "/dev-tools", "/skills", "/windows", "/opc/linepaycheck", "/daily-life/whats-this-mail"]) {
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

// Each open project is its own Worker, deployed from its own repository. rerun is left out: its
// only page is noindex, so its sitemap is empty.
test("robots.txt lists the sitemaps of the open projects", () => {
  const robots = readFileSync("public/robots.txt", "utf8");
  for (const path of [
    "bridge/sitemap-index.xml",
    "everyhumancan/sitemap.xml",
    "litmundi/sitemap-index.xml",
    "open-problem-lab/sitemap.xml",
    "openamp-foundry/sitemap.xml",
    "openhypothesis/sitemap.xml",
    "projectlongtail/sitemap-index.xml",
    "polystd/sitemap.xml",
  ]) {
    assert.ok(robots.includes(`\nSitemap: https://runlumi.app/${path}`), path);
  }
});
