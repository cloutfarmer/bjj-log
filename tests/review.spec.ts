import { expect, test } from "@playwright/test";
import { parseBrief } from "../lib/brief";
import { addGoals, parseGoals, setGoalResult } from "../lib/goals";
import { JOBS } from "../lib/ai/jobs";
import { activeTags, daysBefore, shortDate } from "../lib/review";

// Pure tests: made-up notes only, no model call.

test("goals live in the note as goal: lines and keep the rest of the note", () => {
  const note = "Knee cut class.\nnext: drill the underhook";
  const withGoals = addGoals(note, ["Pin the far hip", "  Underhook first  ", "pin the far hip"]);
  expect(withGoals).toBe("Knee cut class.\nnext: drill the underhook\n\ngoal: [ ] Pin the far hip\ngoal: [ ] Underhook first");
  expect(addGoals(withGoals, ["Pin the far hip"])).toBe(withGoals);
  expect(addGoals("", ["A"])).toBe("goal: [ ] A");
  const answered = setGoalResult(setGoalResult(withGoals, 1, "kindof"), 0, "hit");
  expect(parseGoals(answered)).toEqual([
    { text: "Pin the far hip", result: "hit" },
    { text: "Underhook first", result: "kindof" },
  ]);
  expect(parseGoals(setGoalResult(answered, 0, "missed"))[0].result).toBe("missed");
  expect(answered.startsWith("Knee cut class.\nnext: drill the underhook")).toBe(true);
  expect(parseGoals("goal: [ ]   \ngoal: nothing")).toEqual([]);
});

test("parseBrief drops points with no note behind them", () => {
  const allowed = new Set(["2026-12-01", "2026-12-03"]);
  const brief = parseBrief({
    enough: true,
    focus: { text: "Knee cut", dates: ["2026-12-03", "2026-12-03"] },
    comingUp: [{ text: "Train hard", dates: [] }, { text: "Half guard", dates: ["2026-11-01", "2026-12-01"] }],
    stuck: [{ text: "Made up", dates: ["2025-01-01"] }],
    keepInMind: "nope",
  }, allowed);
  expect(brief).toBeNull();
  const ok = parseBrief({
    enough: true,
    focus: { text: "Knee cut", dates: ["2026-12-03", "2026-12-03"] },
    comingUp: [{ text: "Train hard", dates: [] }, { text: "Half guard", dates: ["2026-11-01", "2026-12-01"] }],
    stuck: [{ text: "Made up", dates: ["2025-01-01"] }],
    goals: ["a", "a", "b", "c", "d", 5],
  }, allowed);
  expect(ok).toEqual({
    enough: true,
    focus: { text: "Knee cut", dates: ["2026-12-03"] },
    comingUp: [{ text: "Half guard", dates: ["2026-12-01"] }],
    stuck: [],
    keepInMind: [],
    goals: ["a", "b", "c"],
  });
});

test("a thin brief is empty, and a brief with nothing cited counts as thin", () => {
  const empty = { enough: false, focus: null, comingUp: [], stuck: [], keepInMind: [], goals: [] };
  expect(parseBrief({ enough: false, goals: ["x"] })).toEqual(empty);
  expect(parseBrief({ enough: true, focus: { text: "x", dates: [] }, goals: ["x"] })).toEqual(empty);
});

test("dailyBrief cites only notes it was sent and shows past briefs", () => {
  const note = { date: "2026-12-03", tags: ["knee cut"], entry: { text: "Knee cut. goal: [-] Underhook first", sessionTypes: ["class"], attire: "gi" as const } };
  const args = {
    date: "2026-12-07",
    recent: [note],
    openItems: [],
    past: [{ date: "2026-12-05", brief: { enough: true, focus: { text: "Underhook", dates: ["2026-12-03"] }, comingUp: [], stuck: [], keepInMind: [], goals: ["Underhook first"] } }],
    focusTag: "knee cut",
  };
  const input = JOBS.dailyBrief.buildInput(args);
  expect(input).toContain("focus technique: knee cut");
  expect(input).toContain("past brief 2026-12-05 | focus: Underhook | goals: Underhook first");
  expect(input).toContain("2026-12-03 | gi | class | knee cut | Knee cut. goal: [-] Underhook first");
  const reply = '{"enough":true,"focus":{"text":"Underhook","dates":["2026-12-03","2026-12-04"]},"goals":["Underhook 3 times"]}';
  expect(JOBS.dailyBrief.parseOutput(reply, args)?.focus).toEqual({ text: "Underhook", dates: ["2026-12-03"] });
  expect(JOBS.dailyBrief.parseOutput("no", args)).toBeNull();
});

test("activeTags ranks the last two weeks by use, then recency", () => {
  const entryTags = {
    "2026-12-06": { tags: [{ name: "knee cut" }, { name: "triangle" }] },
    "2026-12-04": { tags: [{ name: "knee cut" }] },
    "2026-12-01": { tags: [{ name: "half guard" }] },
    "2026-11-01": { tags: [{ name: "half guard" }, { name: "old" }] },
    "2026-12-09": { tags: [{ name: "future" }] },
  };
  expect(activeTags(entryTags, "2026-12-07")).toEqual([
    { name: "knee cut", count: 2, lastDate: "2026-12-06" },
    { name: "triangle", count: 1, lastDate: "2026-12-06" },
    { name: "half guard", count: 1, lastDate: "2026-12-01" },
  ]);
  expect(daysBefore("2026-03-01", 1)).toBe("2026-02-28");
  expect(shortDate("2026-12-03")).toBe("Dec 3");
});
