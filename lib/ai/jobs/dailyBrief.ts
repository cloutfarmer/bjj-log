import { parseBrief, type Brief } from "../../brief";
import { compactNotes, type NoteForContext } from "../context";
import { extractJson } from "./json";

import type { Job } from "../types";

export interface DailyBriefArgs {
  date: string;
  /** Recent notes before today, or every recent note with the focus tag. */
  recent: NoteForContext[];
  /** Open "next:" items from those notes. */
  openItems: string[];
  /** The last few briefs, so this one doesn't repeat them. */
  past: { date: string; brief: Brief }[];
  /** Set for a brief about one technique. */
  focusTag?: string | null;
}
export type DailyBriefOut = Brief;

function pastLine({ date, brief }: { date: string; brief: Brief }): string {
  const parts = [`past brief ${date}`];
  if (brief.focus) parts.push(`focus: ${brief.focus.text}`);
  if (brief.goals.length) parts.push(`goals: ${brief.goals.join(" / ")}`);
  return parts.join(" | ");
}

export const dailyBrief: Job<DailyBriefArgs, DailyBriefOut> = {
  name: "dailyBrief",
  version: 2,
  system:
    "You write a short brief a jiu-jitsu athlete reads at the gym before training, from their own training notes. " +
    "Each note line is: date | gi/nogi | session types | tags | text | next items. 'goal:' lines in a note are earlier goals: [x] hit, [~] kind of, [-] didn't get there, [ ] not checked. " +
    "Rules: use only what the notes say. Every point must cite the dates of the notes it comes from. Be specific: name the technique, the position and the detail the athlete wrote, quoting their words where it helps. " +
    "Never give generic advice such as 'train hard', 'stay relaxed', 'have fun' or 'drill fundamentals' unless the notes say it. " +
    "Don't repeat a past brief's focus unless its goals were missed or kind of; then say so and suggest a different angle that the notes support. " +
    "comingUp: up to 3 techniques or themes that appear in several recent notes. stuck: problems written in 2 or more notes, or goals missed more than once, with what the notes say about why. " +
    "focus: the one thing to work on today and why, from the notes. keepInMind: up to 3 concrete details from the notes to think about while rolling. " +
    "goals: 1 to 3 measurable goals for today's rolls that can be answered yes or no afterwards, like 'Get to the underhook from knee shield at least 3 times'. " +
    "If the notes are too thin for an honest brief, set enough to false and leave everything else empty. " +
    'Reply with JSON only: {"enough":true,"focus":{"text":"...","dates":["YYYY-MM-DD"]},"comingUp":[{"text":"...","dates":["..."]}],"stuck":[],"keepInMind":[],"goals":["..."]}.',
  // A cap, not a spend: a full brief needs about 500 tokens.
  maxOutputTokens: 900,
  buildInput({ date, recent, openItems, past, focusTag }) {
    return [
      `today: ${date}`,
      focusTag ? `focus technique: ${focusTag} (write the whole brief about this technique only)` : "focus technique: none, pick from the notes",
      openItems.length ? openItems.map((item) => `open next item: ${item}`).join("\n") : "open next items: none",
      past.length ? past.map(pastLine).join("\n") : "past briefs: none",
      "notes:",
      recent.length ? compactNotes(recent) : "none",
    ].join("\n");
  },
  parseOutput(text, { recent }) {
    const data = extractJson(text);
    // Only dates of notes that were sent count as citations.
    return parseBrief(data, new Set(recent.map((note) => note.date)));
  },
};
