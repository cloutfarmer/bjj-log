/**
 * Ramble mode: a note dictated in one go is kept word for word under a marker line, and an
 * organised version sits above it. Everything lives in the note text, like "next:" lines,
 * so no schema change is needed and the raw words are never lost. Pure code, safe anywhere.
 */

export const RAMBLE_MARKER = "--- Ramble (as dictated) ---";

export interface RambleSections {
  summary: string;
  learned: string[];
  worked: string[];
  problems: string[];
  questions: string[];
  next: string[];
}

const HEADINGS: [keyof Omit<RambleSections, "summary" | "next">, string][] = [
  ["learned", "Learned / drilled"],
  ["worked", "What worked"],
  ["problems", "Problems"],
  ["questions", "Questions"],
];

function markerIndex(text: string): number {
  for (const match of text.matchAll(/^.*$/gm)) {
    if (match[0].trim() === RAMBLE_MARKER) return match.index ?? -1;
  }
  return -1;
}

/** The organised part (null when the note has none) and the words as dictated. */
export function splitRamble(text: string): { organised: string | null; raw: string } {
  const at = markerIndex(text);
  if (at === -1) return { organised: null, raw: text };
  const afterMarker = text.indexOf("\n", at);
  return {
    organised: text.slice(0, at).trimEnd(),
    raw: afterMarker === -1 ? "" : text.slice(afterMarker + 1),
  };
}

/** What tagging reads: the organised part when there is one, so the same words aren't read twice. */
export function textForTagging(text: string): string {
  const { organised } = splitRamble(text);
  return organised && organised.trim() ? organised : text;
}

/** The text a summary is made from: the dictated words, never an earlier summary. */
export function rambleSource(text: string): string {
  return splitRamble(text).raw;
}

function bullet(line: string): string {
  return line.replace(/\s+/g, " ").trim();
}

/** The new note: organised sections, "next:" lines the journal already understands, then the raw words. */
export function formatRamble(sections: RambleSections, raw: string): string {
  const blocks: string[] = [];
  const summary = bullet(sections.summary);
  if (summary) blocks.push(summary);
  for (const [key, heading] of HEADINGS) {
    const items = sections[key].map(bullet).filter(Boolean);
    if (items.length) blocks.push([heading, ...items.map((item) => `- ${item}`)].join("\n"));
  }
  const next = sections.next.map(bullet).filter(Boolean);
  if (next.length) blocks.push(next.map((item) => `next: ${item}`).join("\n"));
  blocks.push(`${RAMBLE_MARKER}\n${raw.trim()}`);
  return blocks.join("\n\n");
}

export function hasContent(sections: RambleSections): boolean {
  return Boolean(sections.summary.trim()) || HEADINGS.some(([key]) => sections[key].length > 0) || sections.next.length > 0;
}
