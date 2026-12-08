"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { tagHref, useJournal } from "../../../../lib/useJournal";
import pageStyles from "../../../page.module.css";
import TagActions from "../../molecules/TagActions/TagActions";
import NoteList, { useTagIndex } from "./NoteList";
import styles from "./TagIndexView.module.css";

/** The Tag screen: every note that carries one tag, and the tools to fix a wrong tag. */
export default function TagDetail({ name }: { name: string }) {
  const { tagsLoaded, tagState, hrefs, merge, removeTagEverywhere } = useJournal();
  const index = useTagIndex();
  const router = useRouter();

  if (!tagsLoaded) return <p className={pageStyles.loading} aria-busy="true">Loading tags…</p>;

  const all = index.buckets.flatMap(group => group.tags);
  const tag = all.find(item => item.name === name);
  const others = all.map(item => item.name).filter(other => other !== name).sort();
  return (
    <div className={styles.view}>
      <Link href={hrefs.tags} className={styles.backButton}>‹ All tags</Link>
      {tag ? (
        <>
          <div>
            <h2 className={styles.tagHeading}>{tag.name}</h2>
            <p className={styles.noteMeta}>{tag.bucket} · {tag.count === 1 ? "1 note" : `${tag.count} notes`}</p>
          </div>
          {tagState && (
            <TagActions
              key={`actions-${tag.name}`}
              name={tag.name}
              count={tag.count}
              others={others}
              onMerge={into => merge(tag.name, into)}
              onDelete={() => removeTagEverywhere(tag.name)}
              onDone={into => router.replace(into === null ? hrefs.tags : tagHref(hrefs, into))}
            />
          )}
          {tag.count === 0
            ? <p className={styles.empty}>No notes have this tag.</p>
            : <NoteList key={tag.name} dates={tag.dates} />}
        </>
      ) : (
        <p className={styles.empty}>No tag named “{name}”.</p>
      )}
    </div>
  );
}
