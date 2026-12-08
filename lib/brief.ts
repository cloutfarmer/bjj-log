/**
 * The pre-training brief. Every point names the note dates it came from, so the Review
 * screen can link straight to them and nothing in it is generic advice. Pure code: the
 * job's validator and the browser both use parseBrief.
 */

export interface BriefPoint {
  text: string;
  /** YYYY-MM-DD dates of the notes this point comes from; never empty. */
  dates: string[];
}

export interface Brief {
  /** False when the notes are too thin for an honest brief; the lists are then empty. */
  enough: boolean;
  /** The one thing to work on today. */
  focus: BriefPoint | null;
  /** What keeps showing up in recent notes. */
  comingUp: BriefPoint[];
  /** Problems that keep coming back without the fix landing. */
  stuck: BriefPoint[];
  /** Specific details to keep in mind while rolling. */
  keepInMind: BriefPoint[];
  /** One to three measurable goals for today, checked after training. */
  goals: string[];
}

const MAX_POINTS = 4;
const MAX_GOALS = 3;
const MAX_TEXT = 300;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parsePoint(value: unknown, allowed: ReadonlySet<string> | null): BriefPoint | null {
  if (!isRecord(value) || typeof value.text !== "string" || !Array.isArray(value.dates)) return null;
  const text = value.text.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT);
  const dates = [...new Set(value.dates.filter((d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))]
    .filter((d) => allowed === null || allowed.has(d))
    .sort();
  // A point with no note behind it is exactly the generic advice the brief must not give.
  return text && dates.length ? { text, dates } : null;
}

function parsePoints(value: unknown, allowed: ReadonlySet<string> | null): BriefPoint[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return null;
  const out: BriefPoint[] = [];
  for (const item of value) {
    const point = parsePoint(item, allowed);
    if (point && out.length < MAX_POINTS) out.push(point);
  }
  return out;
}

/**
 * Checks a brief from the model or the server. `allowed` limits citations to the notes
 * actually sent; null accepts any well-formed date. Returns null for an unusable shape.
 */
export function parseBrief(value: unknown, allowed: ReadonlySet<string> | null = null): Brief | null {
  if (!isRecord(value)) return null;
  const comingUp = parsePoints(value.comingUp, allowed);
  const stuck = parsePoints(value.stuck, allowed);
  const keepInMind = parsePoints(value.keepInMind, allowed);
  if (comingUp === null || stuck === null || keepInMind === null) return null;
  const focus = value.focus === null || value.focus === undefined ? null : parsePoint(value.focus, allowed);
  const goals: string[] = [];
  if (Array.isArray(value.goals)) {
    for (const goal of value.goals) {
      if (typeof goal !== "string") continue;
      const text = goal.replace(/\s+/g, " ").trim().slice(0, 160);
      if (text && goals.length < MAX_GOALS && !goals.includes(text)) goals.push(text);
    }
  }
  const enough = value.enough !== false && (focus !== null || comingUp.length > 0);
  return enough
    ? { enough, focus, comingUp, stuck, keepInMind, goals }
    : { enough: false, focus: null, comingUp: [], stuck: [], keepInMind: [], goals: [] };
}
