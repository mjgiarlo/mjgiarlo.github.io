// The GitHub activity tile's stale check in assets/js/daybreak.js, run
// against a minimal DOM stub. Run with: node --test spec/js/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const source = readFileSync(fileURLToPath(new URL("../../assets/js/daybreak.js", import.meta.url)), "utf8");
const GENERATED = "2026-12-08T17:00:00Z";
const DAY = 24 * 60 * 60 * 1000;

function element(attributes = {}) {
  return {
    attributes,
    hidden: true,
    textContent: "",
    classes: new Set(),
    getAttribute(name) { return name in this.attributes ? this.attributes[name] : null; },
    get classList() {
      const classes = this.classes;
      return { add: (name) => classes.add(name), toggle() {}, contains: (name) => classes.has(name) };
    },
  };
}

// Load daybreak.js with the clock at NOW and, unless TILE is null, a tile
// generated at GENERATED_AT. Returns the tile's parts after the script ran.
function run({ now, generatedAt = GENERATED, tile = true }) {
  const title = element();
  title.textContent = "This week on GitHub";
  const note = element();
  const section = tile ? element({ "data-activity-generated": generatedAt }) : null;
  if (section) {
    section.querySelector = (selector) =>
      ({ "[data-activity-title]": title, "[data-activity-stale]": note })[selector] || null;
  }
  const document = {
    readyState: "complete",
    documentElement: element(),
    querySelector: (selector) => (selector === "[data-activity-generated]" ? section : null),
    querySelectorAll: () => [],
    getElementById: () => null,
    createElement: () => element(),
    addEventListener() {},
  };
  document.documentElement.setAttribute = () => {};
  const FixedDate = class extends Date {
    static now() { return Date.parse(now); }
  };
  const context = {
    document,
    window: { matchMedia: () => ({ matches: false, addEventListener() {} }), location: {} },
    localStorage: { getItem: () => null, setItem() {} },
    Date: FixedDate,
  };
  vm.runInNewContext(source, context);
  return { title: title.textContent, noteHidden: note.hidden, stale: section ? section.classes.has("tile--stale") : null };
}

test("fresh data keeps the tile as is", () => {
  const result = run({ now: "2026-12-09T09:00:00Z" });
  assert.deepEqual(result, { title: "This week on GitHub", noteHidden: true, stale: false });
});

test("data exactly three days old is still fresh", () => {
  const result = run({ now: new Date(Date.parse(GENERATED) + 3 * DAY).toISOString() });
  assert.equal(result.title, "This week on GitHub");
  assert.equal(result.noteHidden, true);
});

test("data older than three days retitles the tile and shows the note", () => {
  const result = run({ now: new Date(Date.parse(GENERATED) + 3 * DAY + 1).toISOString() });
  assert.deepEqual(result, { title: "Recently on GitHub", noteHidden: false, stale: true });
});

test("an unparseable timestamp leaves the tile alone", () => {
  const result = run({ now: "2027-06-01T00:00:00Z", generatedAt: "not a date" });
  assert.deepEqual(result, { title: "This week on GitHub", noteHidden: true, stale: false });
});

test("a page without the tile is unaffected", () => {
  assert.doesNotThrow(() => run({ now: "2027-06-01T00:00:00Z", tile: false }));
});
