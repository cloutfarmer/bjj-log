import styles from "./GoalCheck.module.css";

import type { GoalResult } from "../../../../lib/goals";

const CHOICES: { result: GoalResult; label: string }[] = [
  { result: "hit", label: "Hit it" },
  { result: "kindof", label: "Kind of" },
  { result: "missed", label: "No" },
];

interface GoalCheckProps {
  text: string;
  result: GoalResult;
  busy: boolean;
  /** Tapping the current answer again clears it. */
  onAnswer: (result: GoalResult) => void;
}

/** One of today's goals, answered after training. */
export default function GoalCheck({ text, result, busy, onAnswer }: GoalCheckProps) {
  return (
    <li className={styles.goal}>
      <span className={styles.text}>{text}</span>
      <span className={styles.choices} role="group" aria-label={`How did it go: ${text}`}>
        {CHOICES.map(choice => (
          <button
            key={choice.result}
            type="button"
            className={`${styles.choice} ${result === choice.result ? styles[choice.result] : ""}`}
            aria-pressed={result === choice.result}
            disabled={busy}
            onClick={() => onAnswer(result === choice.result ? "open" : choice.result)}
          >
            {choice.label}
          </button>
        ))}
      </span>
    </li>
  );
}
