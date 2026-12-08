import CiteLink from "../../atoms/CiteLink/CiteLink";
import styles from "./BriefPoint.module.css";

import type { BriefPoint as Point } from "../../../../lib/brief";

/** One brief point and the notes it came from. */
export default function BriefPoint({ point, hrefFor }: { point: Point; hrefFor: (date: string) => string }) {
  return (
    <li className={styles.point}>
      <span className={styles.text}>{point.text}</span>
      <span className={styles.cites} aria-label="From your notes">
        {point.dates.map(date => <CiteLink key={date} date={date} href={hrefFor(date)} />)}
      </span>
    </li>
  );
}
