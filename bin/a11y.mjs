#!/usr/bin/env node
// Check the built site (_site) for accessibility problems with axe-core,
// against WCAG 2.2 A and AA (plus axe's best-practice rules, reported but
// not failing). Each page is checked in light and dark mode, on a desktop
// and a phone viewport, in Firefox; the search dialog is checked open.
//
// Usage: npm ci && npx playwright install firefox   # once
//        bin/a11y.mjs                                # after a build
//        bin/a11y.mjs /about/ /vita/                 # only these pages
//
// Build first: JEKYLL_ENV=production bundle exec jekyll build
// Exits 1 if any WCAG violation is found.

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { firefox } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const SITE = fileURLToPath(new URL("../_site/", import.meta.url));
const PAGES = process.argv.slice(2).length > 0 ? process.argv.slice(2) : [
  "/", "/blog/", "/blog/archive/", "/blog/2005/11/30/a-restrictive-ipsec-script/",
  "/projects/", "/presentations/", "/publications/", "/vita/", "/about/", "/404.html",
];
const VIEWPORTS = [{ name: "desktop", width: 1280, height: 900 }, { name: "phone", width: 390, height: 844 }];
const SCHEMES = ["light", "dark"];
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".woff2": "font/woff2", ".ico": "image/x-icon", ".xml": "application/xml",
};

// A minimal static server for _site (directory URLs serve index.html).
function serve() {
  const server = createServer(async (req, res) => {
    try {
      let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
      if (path.includes("..")) throw new Error("bad path");
      let file = join(SITE, path);
      if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, "index.html");
      const body = await readFile(file);
      res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("not found");
    }
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

function report(label, results) {
  const failing = results.violations.filter((v) => v.tags.some((t) => WCAG_TAGS.includes(t)));
  const advisory = results.violations.filter((v) => !failing.includes(v));
  for (const v of failing) {
    console.log(`FAIL ${label}  ${v.id} (${v.impact}): ${v.help}`);
    for (const node of v.nodes.slice(0, 5)) console.log(`       ${node.target.join(" ")}`);
    if (v.nodes.length > 5) console.log(`       … and ${v.nodes.length - 5} more`);
  }
  for (const v of advisory) console.log(`note ${label}  ${v.id}: ${v.help} (${v.nodes.length})`);
  return failing.length;
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await firefox.launch();
let failures = 0;
let checks = 0;
try {
  for (const scheme of SCHEMES) {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({ colorScheme: scheme, viewport, reducedMotion: "reduce" });
      const page = await context.newPage();
      for (const path of PAGES) {
        await page.goto(base + path, { waitUntil: "load" });
        const label = `${path} [${scheme}, ${viewport.name}]`;
        failures += report(label, await new AxeBuilder({ page }).withTags([...WCAG_TAGS, "best-practice"]).analyze());
        checks += 1;
      }
      // The search dialog, open with a query.
      await page.goto(base + "/", { waitUntil: "load" });
      await page.keyboard.press("/");
      await page.keyboard.type("repository");
      await page.waitForTimeout(300);
      failures += report(`search dialog [${scheme}, ${viewport.name}]`,
        await new AxeBuilder({ page }).include("dialog").withTags(WCAG_TAGS).analyze());
      checks += 1;
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`${checks} checks, ${failures} WCAG violation${failures === 1 ? "" : "s"}.`);
process.exit(failures > 0 ? 1 : 0);
