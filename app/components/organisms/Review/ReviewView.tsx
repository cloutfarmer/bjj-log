"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { addGoals, parseGoals, setGoalResult, type GoalResult } from "../../../../lib/goals";
import { activeTags, shortDate } from "../../../../lib/review";
import { dateKey, dayHref, useJournal } from "../../../../lib/useJournal";
import pageStyles from "../../../page.module.css";
import BriefPoint from "../../molecules/BriefPoint/BriefPoint";
import GoalCheck from "../../molecules/GoalCheck/GoalCheck";
import styles from "./ReviewView.module.css";

import type { BriefDay } from "../../../../lib/aiClient";
import type { Brief } from "../../../../lib/brief";

type Load = { state: "loading" } | { state: "failed" } | { state: "ready"; day: BriefDay };

function BriefBody({ brief, hrefFor, showGoals = false }: { brief: Brief; hrefFor: (date: string) => string; showGoals?: boolean }) {
  if (!brief.enough) {
    return <p className={styles.muted}>Not enough in your recent notes for a useful brief yet. A few more sessions written up and it will have something to say.</p>;
  }
  const sections: { title: string; points: Brief["comingUp"] }[] = [
    { title: "Keeps coming up", points: brief.comingUp },
    { title: "Stuck on", points: brief.stuck },
    { title: "Keep in mind while rolling", points: brief.keepInMind },
  ];
  return (
    <>
      {brief.focus && (
        <div className={styles.focus}>
          <p className={styles.eyebrow}>Focus today</p>
          <ul className={styles.points}><BriefPoint point={brief.focus} hrefFor={hrefFor} /></ul>
        </div>
      )}
      {sections.filter(section => section.points.length > 0).map(section => (
        <div key={section.title} className={styles.section}>
          <h3 className={styles.sectionTitle}>{section.title}</h3>
          <ul className={styles.points}>
            {section.points.map(point => <BriefPoint key={point.text} point={point} hrefFor={hrefFor} />)}
          </ul>
        </div>
      ))}
      {showGoals && brief.goals.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Goals</h3>
          <ul className={styles.plain}>{brief.goals.map(goal => <li key={goal}>{goal}</li>)}</ul>
        </div>
      )}
    </>
  );
}

/** The Review screen: check in at the gym, read the brief, answer today's goals afterwards. */
export default function ReviewView() {
  const { hrefs, entries, save, brief: api, tagState, tagsLoaded } = useJournal();
  const today = dateKey(new Date());
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [making, setMaking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [tagView, setTagView] = useState<{ tag: string; brief: Brief | null; state: "loading" | "ready" | "failed" } | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  // Loads once per day shown; the API object may be rebuilt on every render.
  const apiRef = useRef(api);
  apiRef.current = api;
  const hasApi = api !== undefined;
  useEffect(() => {
    const current = apiRef.current;
    if (!current) return;
    let cancelled = false;
    void current.load(today).then(day => {
      if (!cancelled) setLoad(day ? { state: "ready", day } : { state: "failed" });
    });
    return () => { cancelled = true; };
  }, [hasApi, today]);

  const hrefFor = useCallback((date: string) => dayHref(hrefs, date), [hrefs]);
  const entry = entries[today];
  const goals = entry ? parseGoals(entry.text) : [];

  /** Writes today's note through the journal's own save, so versions and conflicts work as usual. */
  async function writeToday(change: (text: string) => string, failure: string): Promise<boolean> {
    const current = entries[today];
    const text = change(current?.text ?? "");
    if (current && text === current.text) return true;
    setSaving(true);
    setNotice("");
    try {
      await save(today, { text, sessionTypes: current?.sessionTypes ?? [], attire: current?.attire ?? null }, current?.version ?? null);
      return true;
    } catch {
      if (alive.current) setNotice(failure);
      return false;
    } finally {
      if (alive.current) setSaving(false);
    }
  }

  async function checkIn() {
    if (!api || making || load.state !== "ready") return;
    setMaking(true);
    setNotice("");
    const result = await api.request(today);
    if (!alive.current) return;
    setMaking(false);
    if (result === null || result === "check-in-first") {
      setNotice("Couldn't make your review right now. Please retry.");
      return;
    }
    setLoad({ state: "ready", day: { ...load.day, today: result } });
    // Checking in marks today as a training day: the goals go into today's note.
    await writeToday(
      text => (result.goals.length ? addGoals(text, result.goals) : text.trim() ? text : "Checked in for training."),
      "Your review is ready, but its goals couldn't be added to today's note. Use the button below to retry.",
    );
  }

  async function openTag(tag: string) {
    if (!api) return;
    if (tagView?.tag === tag) { setTagView(null); return; }
    setTagView({ tag, brief: null, state: "loading" });
    const checkedIn = load.state === "ready" && load.day.today !== null;
    let brief = await api.loadTag(today, tag);
    if (brief === null && checkedIn) {
      const made = await api.request(today, tag);
      brief = made === "check-in-first" ? null : made;
    }
    if (!alive.current) return;
    setTagView(current => (current?.tag === tag ? { tag, brief, state: brief || !checkedIn ? "ready" : "failed" } : current));
  }

  if (!tagsLoaded) return <p className={pageStyles.loading} aria-busy="true">Loading…</p>;
  if (!api || !tagState) {
    return (
      <div className={styles.view}>
        <h2 className={styles.heading}>Review</h2>
        <p className={styles.muted}>Review needs the AI features, which are unavailable right now. Your notes are safe.</p>
      </div>
    );
  }

  const todayBrief = load.state === "ready" ? load.day.today : null;
  const last = load.state === "ready" ? load.day.last : null;
  const tags = activeTags(tagState.entryTags, today);
  const missingGoals = todayBrief ? todayBrief.goals.filter(goal => !goals.some(g => g.text.toLowerCase() === goal.toLowerCase())) : [];

  return (
    <div className={styles.view}>
      <div>
        <h2 className={styles.heading}>Review</h2>
        <p className={styles.muted}>{todayBrief ? "Checked in today." : "At the gym? Check in to get today's brief."}</p>
      </div>

      {load.state === "loading" && <p className={pageStyles.loading} aria-busy="true">Loading your review…</p>}
      {load.state === "failed" && <p className={styles.muted}>Your review couldn&apos;t load right now. Your notes are safe.</p>}

      {load.state === "ready" && !todayBrief && (
        <section className={styles.card} aria-label="Check in">
          <button type="button" className={styles.primary} disabled={making || !load.day.available} onClick={() => void checkIn()}>
            {making ? "Making your review…" : "Check in for training"}
          </button>
          <p className={styles.small}>Marks today as a training day and makes one brief from your recent notes.</p>
        </section>
      )}

      {notice && <p role="alert" className={styles.notice}>{notice}</p>}

      {todayBrief && (
        <section className={styles.card} aria-label="Today's brief">
          <BriefBody brief={todayBrief} hrefFor={hrefFor} />
        </section>
      )}

      {(goals.length > 0 || missingGoals.length > 0) && (
        <section className={styles.card} aria-label="Today's goals">
          <h3 className={styles.sectionTitle}>Today&apos;s goals</h3>
          {goals.length > 0 && (
            <>
              <p className={styles.small}>After training, how did each go?</p>
              <ul className={styles.goals}>
                {goals.map((goal, index) => (
                  <GoalCheck
                    key={`${index}-${goal.text}`}
                    text={goal.text}
                    result={goal.result}
                    busy={saving}
                    onAnswer={(result: GoalResult) => void writeToday(text => setGoalResult(text, index, result), "Couldn't save that answer. Please retry.")}
                  />
                ))}
              </ul>
            </>
          )}
          {missingGoals.length > 0 && (
            <button
              type="button"
              className={styles.secondary}
              disabled={saving}
              onClick={() => void writeToday(text => addGoals(text, missingGoals), "Couldn't add the goals to today's note. Please retry.")}
            >
              Add {missingGoals.length === 1 ? "this goal" : "these goals"} to today&apos;s note
            </button>
          )}
        </section>
      )}

      {!todayBrief && last && (
        <section className={styles.card} aria-label="Your last brief">
          <p className={styles.eyebrow}>Your last brief · {shortDate(last.date)}</p>
          <BriefBody brief={last.brief} hrefFor={hrefFor} />
        </section>
      )}

      <section className={styles.tagsSection} aria-label="Active tags">
        <h3 className={styles.sectionTitle}>Your last two weeks</h3>
        {tags.length === 0 ? (
          <p className={styles.muted}>No tagged notes in the last two weeks.</p>
        ) : (
          <ul className={styles.tagList}>
            {tags.map(tag => (
              <li key={tag.name}>
                <button
                  type="button"
                  className={`${styles.tagRow} ${tagView?.tag === tag.name ? styles.tagOpen : ""}`}
                  aria-expanded={tagView?.tag === tag.name}
                  onClick={() => void openTag(tag.name)}
                >
                  <span className={styles.tagName}>{tag.name}</span>
                  <span className={styles.tagMeta}>{tag.count === 1 ? "1 note" : `${tag.count} notes`} · {shortDate(tag.lastDate)}</span>
                </button>
                {tagView?.tag === tag.name && (
                  <div className={styles.tagBrief}>
                    {tagView.state === "loading" && <p className={pageStyles.loading} aria-busy="true">Making a brief on {tag.name}…</p>}
                    {tagView.state === "failed" && <p className={styles.muted}>Couldn&apos;t make this brief right now. Please retry.</p>}
                    {tagView.state === "ready" && !tagView.brief && <p className={styles.muted}>Check in first to get a brief on {tag.name}.</p>}
                    {tagView.state === "ready" && tagView.brief && (
                      <>
                        <BriefBody brief={tagView.brief} hrefFor={hrefFor} showGoals />
                        {tagView.brief.goals.length > 0 && (
                          <button
                            type="button"
                            className={styles.secondary}
                            disabled={saving}
                            onClick={() => {
                              const picked = tagView.brief?.goals ?? [];
                              void writeToday(text => addGoals(text, picked), "Couldn't add the goals to today's note. Please retry.");
                            }}
                          >
                            Make {tag.name} today&apos;s focus
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
