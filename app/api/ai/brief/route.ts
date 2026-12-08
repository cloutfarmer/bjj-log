import { isAuthenticated, isSameOrigin } from "../../../../lib/auth";
import { parseBrief, type Brief } from "../../../../lib/brief";
import { isDate } from "../../../../lib/entries";
import { apiKey, modelFor } from "../../../../lib/ai/config";
import { openNextItems, type NoteForContext } from "../../../../lib/ai/context";
import { JOBS } from "../../../../lib/ai/jobs";
import { anthropicProvider } from "../../../../lib/ai/provider";
import { runJob } from "../../../../lib/ai/run";
import { pastBriefs, pgStore, recentNotes } from "../../../../lib/ai/store";
import { textForTagging } from "../../../../lib/ramble";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UNAVAILABLE = "AI features are unavailable right now.";
const HEADERS = { "Cache-Control": "private, no-store" };
const RECENT_NOTES = 10;
const TAG_NOTES = 8;
const PAST_BRIEFS = 3;

const tagScope = (date: string, tag: string) => `${date}#tag:${tag}`;
const validTag = (v: unknown): v is string => typeof v === "string" && v.length >= 1 && v.length <= 40;

/** The saved brief for a scope, or null when there is none or its reply was unusable. */
async function savedBrief(scope: string): Promise<Brief | null> {
  const saved = await pgStore.getOutput("dailyBrief", scope);
  return saved ? parseBrief(saved.output) : null;
}

async function notesFor(date: string, tag: string | null): Promise<NoteForContext[]> {
  const rows = await recentNotes(date, tag ? TAG_NOTES : RECENT_NOTES, tag);
  // A summarised ramble counts once: its organised part, not the dictated words again.
  return rows.map((row) => ({
    date: row.date,
    tags: row.tags,
    entry: { text: textForTagging(row.text), sessionTypes: row.sessionTypes, attire: row.attire },
  }));
}

// Reads only: today's brief if there is one, and the latest earlier brief to show without a check-in.
export async function GET(request: Request) {
  if (!(await isAuthenticated())) return new Response("Unauthorized", { status: 401 });
  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  const tag = url.searchParams.get("tag");
  if (!isDate(date)) return new Response("Invalid date", { status: 400 });
  if (tag !== null && !validTag(tag)) return new Response("Invalid tag", { status: 400 });
  try {
    if (tag !== null) return Response.json({ brief: await savedBrief(tagScope(date, tag)) }, { headers: HEADERS });
    const today = await savedBrief(date);
    let last: { date: string; brief: Brief } | null = null;
    for (const row of await pastBriefs(date, PAST_BRIEFS)) {
      const brief = parseBrief(row.output);
      if (brief) { last = { date: row.date, brief }; break; }
    }
    return Response.json({ available: apiKey() !== null, today, last }, { headers: HEADERS });
  } catch {
    return new Response(UNAVAILABLE, { status: 503 });
  }
}

// The check-in. A day's brief is made once; pressing again returns the saved one at no cost.
// A brief about one tag is allowed only after that day's check-in, also once per tag.
export async function POST(request: Request) {
  if (!(await isAuthenticated())) return new Response("Unauthorized", { status: 401 });
  if (!isSameOrigin(request)) return new Response("Forbidden", { status: 403 });
  let body;
  try { body = await request.json(); } catch { return new Response("Invalid JSON", { status: 400 }); }
  const date: unknown = body?.date;
  const tag: unknown = body?.tag ?? null;
  if (!isDate(date)) return new Response("Invalid date", { status: 400 });
  if (tag !== null && !validTag(tag)) return new Response("Invalid tag", { status: 400 });
  try {
    const scope = tag === null ? date : tagScope(date, tag);
    const existing = await savedBrief(scope);
    if (existing) return Response.json({ brief: existing, called: false }, { headers: HEADERS });
    if (tag !== null && (await savedBrief(date)) === null) return new Response("Check in first", { status: 409 });

    const key = apiKey();
    if (key === null) return new Response(UNAVAILABLE, { status: 503 });
    const recent = await notesFor(date, tag);
    const past: { date: string; brief: Brief }[] = [];
    if (tag === null) {
      for (const row of await pastBriefs(date, PAST_BRIEFS)) {
        const brief = parseBrief(row.output);
        if (brief) past.push({ date: row.date, brief });
      }
    }
    const result = await runJob(
      JOBS.dailyBrief,
      scope,
      { date, recent, openItems: openNextItems(recent), past, focusTag: tag },
      { store: pgStore, provider: anthropicProvider(key), model: modelFor("dailyBrief") },
    );
    if (!result.ok) return new Response(UNAVAILABLE, { status: 503 });
    return Response.json({ brief: result.output, called: !result.cached }, { headers: HEADERS });
  } catch {
    return new Response(UNAVAILABLE, { status: 503 });
  }
}
