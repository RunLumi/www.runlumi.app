// IndexNow: tell Bing, Yandex, Seznam, Naver and the other IndexNow engines
// that runlumi.app changed, so they recrawl without waiting for the sitemap.
// Run after every production deploy by scripts/release.mjs, or by hand:
//
//   npm run indexnow                 submit every URL in the domain's sitemaps
//   INDEXNOW_DRY_RUN=1 npm run indexnow   list what would be sent
//
// The key is public by design: it lives at https://runlumi.app/<key>.txt
// (public/<key>.txt) and proves we own the host. One key file at the root
// covers every path on runlumi.app, including the /apps, /games, /verify,
// /skills and /dev Workers. Subdomains (phieuluong., workflows.) need their
// own key file and are not submitted here.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const INDEXNOW_KEY = "9b2b9fbf970ba1567c6822786dc9fba5";
export const HOST = "runlumi.app";
const SITE = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS = 10_000; // IndexNow's limit per request
const USER_AGENT = "runlumi-indexnow";

/** Sitemap URLs listed in robots.txt text. */
export function sitemapsFromRobots(robots) {
  return [...robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gim)].map((m) => m[1]);
}

/** <loc> values in a sitemap or sitemap index, XML entities decoded. */
export function locsFromSitemap(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) =>
    m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&"),
  );
}

/** Unique URLs on exactly runlumi.app (IndexNow rejects other hosts for this key). */
export function urlsForHost(urls, host = HOST) {
  const seen = new Set();
  for (const raw of urls) {
    let url;
    try {
      url = new URL(raw);
    } catch {
      continue;
    }
    if (url.protocol === "https:" && url.hostname === host) seen.add(url.href);
  }
  return [...seen];
}

/** Request bodies for the IndexNow JSON API, at most MAX_URLS URLs each. */
export function buildPayloads(urlList, { host = HOST, key = INDEXNOW_KEY, max = MAX_URLS } = {}) {
  const payloads = [];
  for (let i = 0; i < urlList.length; i += max) {
    payloads.push({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urlList.slice(i, i + max) });
  }
  return payloads;
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
}

/** Every URL in the sitemaps robots.txt lists, following sitemap indexes one level. */
async function collectUrls(robotsText) {
  const found = [];
  for (const sitemap of sitemapsFromRobots(robotsText)) {
    try {
      const xml = await fetchText(sitemap);
      const locs = locsFromSitemap(xml);
      if (/<sitemapindex[\s>]/.test(xml)) {
        for (const child of locs) found.push(...locsFromSitemap(await fetchText(child).catch(() => "")));
      } else {
        found.push(...locs);
      }
    } catch (error) {
      console.warn(`indexnow: skipped ${sitemap}: ${error.message}`);
    }
  }
  return urlsForHost(found);
}

export async function submit({ dryRun = process.env.INDEXNOW_DRY_RUN === "1" } = {}) {
  const liveKey = (await fetchText(`${SITE}/${INDEXNOW_KEY}.txt`).catch(() => "")).trim();
  if (liveKey !== INDEXNOW_KEY) {
    const problem = `key file ${SITE}/${INDEXNOW_KEY}.txt is not live yet`;
    if (!dryRun) throw new Error(problem);
    console.warn(`indexnow: ${problem} (dry run continues)`);
  }

  const urls = await collectUrls(await fetchText(`${SITE}/robots.txt`));
  if (urls.length === 0) throw new Error("no runlumi.app URLs found in the sitemaps");

  for (const payload of buildPayloads(urls)) {
    if (dryRun) {
      console.log(`indexnow: dry run, would submit ${payload.urlList.length} URLs:\n` + payload.urlList.join("\n"));
      continue;
    }
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": USER_AGENT },
      body: JSON.stringify(payload),
    });
    // 200 = accepted and key verified; 202 = accepted, key check pending.
    if (res.status !== 200 && res.status !== 202) {
      throw new Error(`IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }
    console.log(`indexnow: submitted ${payload.urlList.length} URLs (HTTP ${res.status})`);
  }
  return urls.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  submit().catch((error) => {
    console.error(`indexnow: ${error.message}`);
    process.exit(1);
  });
}

// Keep the committed key file and the constant in step.
export function keyFileMatches(publicDir = new URL("../public/", import.meta.url)) {
  return readFileSync(new URL(`${INDEXNOW_KEY}.txt`, publicDir), "utf8").trim() === INDEXNOW_KEY;
}
