import Link from "next/link";
import { shortDate } from "../../../../lib/review";
import styles from "./CiteLink.module.css";

/** A link to the note a brief point came from, labelled with its short date. */
export default function CiteLink({ date, href }: { date: string; href: string }) {
  return (
    <Link href={href} className={styles.cite} aria-label={`Open the note from ${shortDate(date)}`}>
      {shortDate(date)}
    </Link>
  );
}
