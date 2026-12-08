"use client";

import { useEffect, useRef, useState } from "react";
import { splitRamble } from "../../../../lib/ramble";
import styles from "./RambleSummary.module.css";

interface RambleSummaryProps {
  /** The editor draft, usually dictated with the phone keyboard. */
  text: string;
  /** Called with the new draft when the organised version is accepted. */
  onApply: (text: string) => void;
  /** Resolves to the organised draft, "" when there was nothing to organise, null on failure. */
  onSummarise: (text: string) => Promise<string | null>;
}

type Result = { forText: string; text: string };
type Notice = { forText: string; message: string };

/* Ramble mode: dictate the note in one go, then press once. The organised version is shown
 * first; accepting it hands a new draft to the editor, with the dictated words kept word for
 * word underneath, and the user still presses Save. Nothing here writes a note. */
export default function RambleSummary({ text, onApply, onSummarise }: RambleSummaryProps) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const summarised = splitRamble(text).organised !== null;

  async function summarise() {
    if (busy) return;
    const sent = text;
    setBusy(true);
    setNotice(null);
    setResult(null);
    const organised = await onSummarise(sent);
    if (!mounted.current) return;
    setBusy(false);
    if (organised === null) setNotice({ forText: sent, message: "Summarise is unavailable right now." });
    else if (organised === "") setNotice({ forText: sent, message: "Nothing to organise in this note." });
    else setResult({ forText: sent, text: organised });
  }

  // A preview of an older draft would replace newer typing, so it is shown only while the draft is unchanged.
  const preview = result !== null && result.forText === text ? result.text : null;
  const message = notice !== null && notice.forText === text ? notice.message : null;
  const organisedPart = preview === null ? null : splitRamble(preview).organised;

  return (
    <section className={styles.ramble} aria-label="Ramble mode">
      <div className={styles.row}>
        <button
          type="button"
          className={styles.button}
          disabled={busy || text.trim() === ""}
          onClick={() => void summarise()}
        >
          {busy ? "Organising…" : summarised ? "Summarise ramble again" : "Summarise ramble"}
        </button>
        {message !== null && <p role="status" className={styles.notice}>{message}</p>}
      </div>
      {preview !== null && organisedPart !== null && (
        <div className={styles.preview}>
          <p className={styles.previewLabel}>Organised version. Your dictated words stay underneath, as you said them.</p>
          <div className={styles.previewText}>{organisedPart}</div>
          <div className={styles.row}>
            <button
              type="button"
              className={`${styles.button} ${styles.primary}`}
              onClick={() => { onApply(preview); setResult(null); }}
            >
              Use this
            </button>
            <button type="button" className={styles.button} onClick={() => setResult(null)}>
              Discard
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
