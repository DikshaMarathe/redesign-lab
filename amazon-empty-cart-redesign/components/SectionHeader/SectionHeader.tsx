/*
  SectionHeader — Amazon cart redesign. Figma: SectionHeader (node 12:768).
  One per page section, with an optional right-aligned link.

  Usage:
    <SectionHeader title="Saved for later (1)" />
    <SectionHeader title="Saved for later" linkLabel="See all" onLinkClick={openSaved} />

  What it is: the title at the top of a page section, e.g. "Saved for later (1)".
  Kinds: title only, or title with a link on the right (e.g. "See all").
  States: the title has none. The link has one: keyboard focus (a blue ring when reached with Tab).
  There is no hover state: the design is mobile only.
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
      {/* The link only appears when a linkLabel is given. A tap runs onLinkClick. */}
      {linkLabel && (
        <button type="button" className={styles.link} onClick={onLinkClick}>
          {linkLabel}
        </button>
      )}
    </div>
  )
}
