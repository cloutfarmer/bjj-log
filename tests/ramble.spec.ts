import { expect, test } from "@playwright/test";
import { JOBS } from "../lib/ai/jobs";
import { canonicalTag } from "../lib/ai/tagName";
import { parseNextItems } from "../lib/nextItems";
import { RAMBLE_MARKER, formatRamble, hasContent, rambleSource, splitRamble, textForTagging } from "../lib/ramble";

// Pure tests: made-up notes only, no model call.

const sections = {
  summary: "Half guard class, then rolls.",
  learned: ["Knee shield to underhook"],
  worked: ["Hit the sweep twice"],
  problems: [],
  questions: ["When to switch to deep half?"],
  next: ["Keep the underhook longer"],
};

test("formatRamble keeps the dictated words word for word under the marker", () => {
  const raw = "so um half guard today\nand then rolls";
  const text = formatRamble(sections, raw);
  expect(text).toContain("Learned / drilled\n- Knee shield to underhook");
  expect(text).not.toContain("Problems");
  expect(text.endsWith(`${RAMBLE_MARKER}\n${raw}`)).toBe(true);
  expect(parseNextItems(text)).toEqual([{ text: "Keep the underhook longer", done: false }]);
  expect(splitRamble(text).raw).toBe(raw);
  expect(rambleSource(text)).toBe(raw);
});

test("summarising again starts from the dictated words, not the old summary", () => {
  const once = formatRamble(sections, "first ramble");
  const twice = formatRamble({ ...sections, summary: "New." }, rambleSource(once));
  expect(twice.split(RAMBLE_MARKER)).toHaveLength(2);
  expect(rambleSource(twice)).toBe("first ramble");
});

test("a note without the marker is all raw, and tagging reads the organised part only", () => {
  expect(splitRamble("plain note")).toEqual({ organised: null, raw: "plain note" });
  expect(textForTagging("plain note")).toBe("plain note");
  const text = formatRamble(sections, "um kimura stuff");
  expect(textForTagging(text)).not.toContain("um kimura");
  expect(textForTagging(`${RAMBLE_MARKER}\nonly raw`)).toBe(`${RAMBLE_MARKER}\nonly raw`);
});

test("summariseRamble parses sections and rejects junk", () => {
  const reply = '{"summary":" Class. ","learned":["a","  b  ",5],"worked":[],"next":["c"]}';
  expect(JOBS.summariseRamble.parseOutput(reply, { text: "x" })).toEqual({
    summary: "Class.", learned: ["a", "b"], worked: [], problems: [], questions: [], next: ["c"],
  });
  expect(JOBS.summariseRamble.parseOutput("nope", { text: "x" })).toBeNull();
  expect(JOBS.summariseRamble.parseOutput('{"learned":"a"}', { text: "x" })).toBeNull();
  const empty = JOBS.summariseRamble.parseOutput("{}", { text: "x" });
  expect(empty && hasContent(empty)).toBe(false);
});

test("canonicalTag lands variants on one name", () => {
  expect(canonicalTag("Heel-Hooks", [])).toBe("heel hook");
  expect(canonicalTag("half gaurd", [])).toBe("half guard");
  expect(canonicalTag("Arm Drags", ["arm drag"])).toBe("arm drag");
  expect(canonicalTag("50/50", [])).toBe("50/50");
  expect(canonicalTag("cross", [])).toBe("cross");
  expect(canonicalTag("   ", [])).toBeNull();
  expect(canonicalTag(5, [])).toBeNull();
  expect(canonicalTag("x".repeat(41), [])).toBeNull();
});
