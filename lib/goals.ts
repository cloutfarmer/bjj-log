/**
 * Today's goals live in the note text as "goal:" lines, like "next:" lines, so no schema
 * change is needed and the next brief reads how they went straight from the note.
 *   goal: [ ] not checked yet   goal: [x] hit it   goal: [~] kind of   goal: [-] didn't get there
 */

export type GoalResult = "open" | "hit" | "kindof" | "missed";

export interface Goal {
  text: string;
  result: GoalResult;
}

const GOAL_LINE = /^goal:\s*\[([ x~-])\]\s*(.*)$/i;
const MARK: Record<GoalResult, string> = { open: " ", hit: "x", kindof: "~", missed: "-" };
const RESULT: Record<string, GoalResult> = { " ": "open", x: "hit", "~": "kindof", "-": "missed" };

function parseLine(line: string): Goal | null {
  const match = GOAL_LINE.exec(line.trim());
  if (!match) return null;
  const text = match[2].trim();
  return text ? { text, result: RESULT[match[1].toLowerCase()] } : null;
}

export function parseGoals(noteText: string): Goal[] {
  const goals: Goal[] = [];
  for (const line of noteText.split(/\r?\n/)) {
    const goal = parseLine(line);
    if (goal) goals.push(goal);
  }
  return goals;
}

export function goalLine(goal: Goal): string {
  return `goal: [${MARK[goal.result]}] ${goal.text.replace(/\s+/g, " ").trim()}`;
}

/** Adds goals not already in the note, under its text. */
export function addGoals(noteText: string, texts: readonly string[]): string {
  const have = new Set(parseGoals(noteText).map((goal) => goal.text.toLowerCase()));
  const lines: string[] = [];
  for (const raw of texts) {
    const text = raw.replace(/\s+/g, " ").trim();
    if (!text || have.has(text.toLowerCase())) continue;
    have.add(text.toLowerCase());
    lines.push(goalLine({ text, result: "open" }));
  }
  if (lines.length === 0) return noteText;
  const base = noteText.trimEnd();
  return base ? `${base}\n\n${lines.join("\n")}` : lines.join("\n");
}

/** Sets how the goal at `index` (counting goal lines only) went. Other lines stay as they are. */
export function setGoalResult(noteText: string, index: number, result: GoalResult): string {
  let seen = -1;
  return noteText
    .split(/\r?\n/)
    .map((line) => {
      const goal = parseLine(line);
      if (!goal) return line;
      seen += 1;
      return seen === index ? goalLine({ ...goal, result }) : line;
    })
    .join("\n");
}
