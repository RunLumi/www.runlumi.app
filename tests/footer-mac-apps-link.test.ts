import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

// runlumi.app/mac-apps is a separate Worker. Without a link from the root site it is orphaned
// from the main domain's navigation, so the shared footer (EN and /vi) must link to it.
test("the shared company footer links to the Mac apps section", () => {
  const footer = readFileSync("src/components/CompanyFooter.astro", "utf8");
  assert.match(footer, /<a href="\/mac-apps\/">\{lang === "vi" \? "Ứng dụng Mac" : "Mac apps"\}<\/a>/);
});
