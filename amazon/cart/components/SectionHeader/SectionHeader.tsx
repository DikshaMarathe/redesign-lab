/*
  SectionHeader — Amazon cart redesign. Figma: SectionHeader (node 12:768).
  One per page section, with an optional right-aligned link.

  Usage:
    <SectionHeader title="Saved for later (1)" />
    <SectionHeader title="Saved for later" linkLabel="See all" onLinkClick={openSaved} />
*/
import styles from './SectionHeader.module.css'

type SectionHeaderProps = {
  title: string
  /** Optional right-aligned link, e.g. "See all". Shown only when given. */
  linkLabel?: string
  onLinkClick?: () => void
  /** id for the heading, so the section can use aria-labelledby. */
  id?: string
}

export function SectionHeader({ title, linkLabel, onLinkClick, id }: SectionHeaderProps) {
  return (
    <div className={styles.header}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {linkLabel && (
        <button type="button" className={styles.link} onClick={onLinkClick}>
          {linkLabel}
        </button>
      )}
    </div>
  )
}
