import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

// Each product section is its own Worker and answers at one form of its address only: /webgames and
// /webapps without a final slash, the others with one. The other form is a redirect (measured on
// 2027-01-01), so a link to it costs every visitor and every crawler a second request.
const redirecting = ["/apps", "/mac-apps", "/games", "/dev-tools", "/skills", "/windows", "/verify", "/polystd", "/webgames/", "/webapps/"];
const files = ["src/components/CompanyFooter.astro", "src/data/content.ts", "src/data/company.ts", "public/llms.txt", "public/llms-full.txt"];

test("links to a product section use the address that answers without a redirect", () => {
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const path of redirecting) {
      // A link ends at a quote, a bracket or a backtick, so "/games/llms.txt" is not a link to "/games".
      const link = new RegExp(`(?:href(?:=|: )"|runlumi\\.app)${path}(?=["\`)])`);
      assert.equal(link.test(text), false, `${file} links to ${path}`);
    }
  }
});
