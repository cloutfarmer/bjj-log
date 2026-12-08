import { BUCKETS, isBucket, type Bucket } from "../buckets";
import { textForTagging } from "../../ramble";
import { MAX_TAGS_PER_ENTRY } from "../tagMatch";
import { canonicalTag } from "../tagName";
import { extractJson } from "./json";

import type { Job } from "../types";

export interface TagNoteArgs {
  text: string;
  tags: readonly string[];
  /** How many notes carry each tag, so the model prefers the established name. */
  counts?: Readonly<Record<string, number>>;
}
export interface TagNoteOut {
  tags: {
    tag: string;
    /** null when the tag already exists. */
    bucket: Bucket | null;
  }[];
}

/** Long enough for a dictated ramble; the model reads the organised part when there is one. */
const MAX_NOTE_CHARS = 6000;

export const tagNote: Job<TagNoteArgs, TagNoteOut> = {
  name: "tagNote",
  version: 4,
  system:
    `Tag this jiu-jitsu training note with up to ${MAX_TAGS_PER_ENTRY} tags, one for each technique or position the note actually works on. ` +
    "Notes often cover what was taught in class and then what came up in rolling or open mat: tag both. " +
    "Never tag a technique that is only mentioned in passing or as a comparison. " +
    "Each tag is the technique's usual name, as specific as the note is: 'half guard', 'knee cut', 'heel hook', not 'guard', 'passing' or 'leg locks', and not a long description like 'half guard sweep to the back'. Singular, lowercase, 1 to 3 words. " +
    "The existing tags are listed with how many notes use each. When the note is about a technique that already has a tag, use that exact tag, even if the note spells it differently; prefer the more used tag when two fit. " +
    "Only create a new tag when no existing tag names that technique. " +
    "For a new tag give its bucket: guard (guards and sweeps), passing (guard passes), leg locks, takedowns (takedowns and standing ties), submissions (chokes and arm locks), escapes (escapes and defenses), pins (mount, side control, knee on belly, north south, back control), other only when none fits. " +
    'Reply with JSON only: {"tags":[{"tag":"..."},{"tag":"...","bucket":"..."}]}, giving a bucket only for a new tag. Reply {"tags":[]} if the note names no technique.',
  // A cap, not a spend: a five-tag reply needs up to about 130 tokens.
  maxOutputTokens: 300,
  buildInput({ text, tags, counts }) {
    const note = textForTagging(text).replace(/\s+/g, " ").trim().slice(0, MAX_NOTE_CHARS);
    const listed = counts ? tags.map((name) => `${name} (${counts[name] ?? 0})`) : [...tags];
    return [
      `tags: ${listed.length ? listed.join(", ") : "none"}`,
      `buckets: ${BUCKETS.join(", ")}`,
      `note: ${note}`,
    ].join("\n");
  },
  parseOutput(text, { tags }) {
    const data = extractJson(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    const list = (data as { tags?: unknown }).tags;
    if (!Array.isArray(list)) return null;
    const out: TagNoteOut["tags"] = [];
    const seen = new Set<string>();
    for (const item of list) {
      if (out.length >= MAX_TAGS_PER_ENTRY) break;
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const { tag, bucket } = item as { tag?: unknown; bucket?: unknown };
      const final = canonicalTag(tag, tags);
      if (final === null || seen.has(final)) continue;
      seen.add(final);
      const exists = tags.includes(final);
      out.push({ tag: final, bucket: exists ? null : isBucket(bucket) ? bucket : "other" });
    }
    return { tags: out };
  },
};
