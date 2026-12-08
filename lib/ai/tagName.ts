import { GLOSSARY, normalizeTerms } from "../glossary";

export const MAX_TAG_LENGTH = 40;

/** Basic shape: lowercase, hyphens and underscores as spaces, single spaces. Keeps "50/50". */
function shape(raw: string): string {
  return raw.toLowerCase().replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}

/** Plural forms a technique name commonly takes, longest ending first. */
function singularForms(name: string): string[] {
  const out: string[] = [];
  if (name.endsWith("ies")) out.push(`${name.slice(0, -3)}y`);
  if (name.endsWith("es")) out.push(name.slice(0, -2));
  if (name.endsWith("s") && !name.endsWith("ss")) out.push(name.slice(0, -1));
  return out;
}

/**
 * One spelling per technique, so "Heel Hooks", "heel-hook" and "heal hook" all land on the
 * tag that already exists or on the glossary name. Returns null for an unusable name.
 * Pure code: it runs on the model's new tags and on tags typed by hand.
 */
export function canonicalTag(raw: unknown, existing: readonly string[]): string | null {
  if (typeof raw !== "string") return null;
  const shaped = shape(raw);
  if (!shaped) return null;
  const byLower = new Map(existing.map((name) => [name.toLowerCase(), name]));
  // An existing tag named exactly this always wins, so re-saving a note never renames its tags.
  const exact = byLower.get(raw.trim().toLowerCase().replace(/\s+/g, " ")) ?? byLower.get(shaped);
  if (exact !== undefined) return exact;
  const fixed = shape(normalizeTerms(shaped));
  // The name as given, then its singular forms, each also with glossary spelling fixes.
  const candidates: string[] = [];
  for (const form of [fixed, shaped, ...singularForms(fixed), ...singularForms(shaped)]) {
    for (const value of [form, shape(normalizeTerms(form))]) {
      if (value && !candidates.includes(value)) candidates.push(value);
    }
  }
  for (const candidate of candidates) {
    const hit = byLower.get(candidate);
    if (hit !== undefined) return hit;
  }
  const glossary = new Set(GLOSSARY);
  const known = candidates.find((candidate) => glossary.has(candidate));
  if (known !== undefined) return known;
  return fixed.length <= MAX_TAG_LENGTH ? fixed : null;
}
