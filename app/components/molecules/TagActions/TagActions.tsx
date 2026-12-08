"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./TagActions.module.css";

interface TagActionsProps {
  /** The tag this page is about. */
  name: string;
  /** How many notes carry it, for the delete warning. */
  count: number;
  /** Every other tag it could be merged into. */
  others: readonly string[];
  /** Folds this tag into another; resolves to whether it worked. */
  onMerge: (into: string) => Promise<boolean>;
  /** Deletes this tag from every note; resolves to whether it worked. */
  onDelete: () => Promise<boolean>;
  /** Called after a merge or delete succeeds, since this tag no longer exists. */
  onDone: (into: string | null) => void;
}

type Pending = { kind: "merge"; into: string } | { kind: "delete" } | null;

/* Fix a wrong tag: merge it into the right one, or delete it. Both ask once more inline,
 * never through a browser dialog, and nothing changes until the second press. */
export default function TagActions({ name, count, others, onMerge, onDelete, onDone }: TagActionsProps) {
  const [into, setInto] = useState("");
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const notes = count === 1 ? "1 note" : `${count} notes`;

  async function confirm() {
    if (!pending || busy) return;
    setBusy(true);
    setError("");
    const ok = pending.kind === "merge" ? await onMerge(pending.into) : await onDelete();
    // The tag is gone once this works, which can unmount this before the reply is read, so
    // leaving the page doesn't wait on being mounted.
    if (ok) {
      onDone(pending.kind === "merge" ? pending.into : null);
      return;
    }
    if (!mounted.current) return;
    setBusy(false);
    setError(pending.kind === "merge" ? "Could not merge. Please retry." : "Could not delete. Please retry.");
  }

  return (
    <section className={styles.actions} aria-label="Fix this tag">
      <div className={styles.row}>
        <label className={styles.label} htmlFor="merge-into">Merge into</label>
        <select
          id="merge-into"
          className={styles.select}
          value={into}
          disabled={busy || others.length === 0}
          onChange={(event) => { setInto(event.target.value); setPending(null); }}
        >
          <option value="">{others.length ? "Choose a tag…" : "No other tags"}</option>
          {others.map((other) => <option key={other} value={other}>{other}</option>)}
        </select>
        <button
          type="button"
          className={styles.button}
          disabled={busy || into === ""}
          onClick={() => setPending({ kind: "merge", into })}
        >
          Merge
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.danger}`}
          disabled={busy}
          onClick={() => setPending({ kind: "delete" })}
        >
          Delete tag
        </button>
      </div>
      {pending && (
        <div role="alert" className={styles.confirm}>
          <p className={styles.message}>
            {pending.kind === "merge"
              ? `Move ${notes} from “${name}” to “${pending.into}” and remove “${name}”?`
              : count === 0
                ? `Delete “${name}”?`
                : `Delete “${name}” and take it off ${notes}? The notes themselves stay.`}
          </p>
          <div className={styles.row}>
            <button
              type="button"
              className={`${styles.button} ${pending.kind === "delete" ? styles.danger : styles.primary}`}
              disabled={busy}
              onClick={() => void confirm()}
            >
              {busy ? "Working…" : pending.kind === "merge" ? "Yes, merge" : "Yes, delete"}
            </button>
            <button type="button" className={styles.button} disabled={busy} onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {error && <p role="status" className={styles.error}>{error}</p>}
    </section>
  );
}
