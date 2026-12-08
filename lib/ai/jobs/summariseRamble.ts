import { extractJson } from "./json";

import type { RambleSections } from "../../ramble";
import type { Job } from "../types";

export interface SummariseRambleArgs {
  /** The words as dictated, never an earlier summary. */
  text: string;
}
export type SummariseRambleOut = RambleSections;

const LIST_KEYS = ["learned", "worked", "problems", "questions", "next"] as const;
const MAX_ITEMS = 10;
const MAX_ITEM_CHARS = 300;

export const summariseRamble: Job<SummariseRambleArgs, SummariseRambleOut> = {
  name: "summariseRamble",
  version: 1,
  system:
    "This is a jiu-jitsu training note dictated while driving home, so it rambles, repeats itself and jumps around. Organise it. " +
    "Use only what the note says: never add advice, techniques or details that are not in it, and keep the athlete's own technique names and key phrases. " +
    "Write short, plain bullet points in the first person, one idea each, merging repeats. " +
    "summary: one sentence on what the session was about. learned: techniques or concepts taught or drilled, with the key details mentioned. " +
    "worked: what went well, in drilling or rolling. problems: what went wrong or felt off. questions: things the athlete wondered about or wants to ask. " +
    "next: things the athlete said to try, fix or work on next time. Leave a list empty when the note says nothing for it. " +
    'Reply with JSON only: {"summary":"...","learned":["..."],"worked":["..."],"problems":["..."],"questions":["..."],"next":["..."]}.',
  // A cap, not a spend: a long ramble's organised version needs about 600 tokens.
  maxOutputTokens: 1200,
  buildInput: ({ text }) => text.replace(/[ \t]+/g, " ").trim().slice(0, 20000),
  parseOutput(text) {
    const data = extractJson(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    const raw = data as Record<string, unknown>;
    const out: SummariseRambleOut = { summary: "", learned: [], worked: [], problems: [], questions: [], next: [] };
    if (typeof raw.summary === "string") out.summary = raw.summary.trim().slice(0, MAX_ITEM_CHARS);
    for (const key of LIST_KEYS) {
      const list = raw[key];
      if (list === undefined) continue;
      if (!Array.isArray(list)) return null;
      for (const item of list) {
        if (typeof item !== "string") continue;
        const line = item.replace(/\s+/g, " ").trim();
        if (line && out[key].length < MAX_ITEMS) out[key].push(line.slice(0, MAX_ITEM_CHARS));
      }
    }
    return out;
  },
};
