/*
  WaysToSaveCard — Amazon cart redesign. Figma: WaysToSaveCard (node 12:748).
  "Ways to save money and time": a Prime row (time) and an Amazon Visa row (money).
  Each whole row is one tap target with a chevron. The Prime "logo" is styled text, not the real logo.

  Usage:
    <WaysToSaveCard onOpenPrime={openPrime} onOpenCard={openVisa} />          // both offers
    <WaysToSaveCard offers={['card']} ... />                                   // already a Prime member
    <WaysToSaveCard offers={['prime']} ... />                                  // already has the card
    <WaysToSaveCard offers={[]} />                                             // has both: renders nothing
    <WaysToSaveCard loading />                                                 // hidden until offers load

  Kinds of card (set by which offers are passed):
  - Both offers:        Prime row, a divider, then the Amazon Visa row.
  - Prime member:       offers={['card']}. Only the Visa row.
  - Has the card:       offers={['prime']}. Only the Prime row.
  - Has both:           offers={[]}. The whole card is hidden (renders nothing).

  States:
  - Hidden while loading: loading is passed. Nothing renders, so the card doesn't pop in late.
  - Default:     the rows at rest.
  - Row pressed: a finger is down on a row. That row's background turns light gray.
  - Row focus:   a row was reached with the keyboard (Tab). A blue ring appears around it.
  Tapping a row opens its offer (onOpenPrime / onOpenCard).
  There is no hover state: the design is mobile only.
*/
import { useId, useState, type PointerEvent, type ReactNode } from 'react'
import chevronIcon from './assets/chevron-right.svg'
import creditCardIcon from './assets/credit-card.svg'
import styles from './WaysToSaveCard.module.css'

export type Offer = 'prime' | 'card'

type WaysToSaveCardProps = {
  offers?: Offer[]
  /** Hidden while offers load, so the card doesn't pop in late. */
  loading?: boolean
  onOpenPrime?: () => void
  onOpenCard?: () => void
  /** Demo only: render a row state statically (for the States view). */
  forceState?: 'pressed' | 'focus'
}

export function WaysToSaveCard({
  offers = ['prime', 'card'],
  loading = false,
  onOpenPrime,
  onOpenCard,
  forceState,
}: WaysToSaveCardProps) {
  const titleId = useId()
  // Hidden while loading, or when there are no offers to show: the card renders nothing.
  if (loading || offers.length === 0) return null

  // One row per offer, in the order given.
  const rows = offers.map((offer) =>
    offer === 'prime' ? (
      <OfferRow
        key="prime"
        logo={<span className={styles.primeWordmark}>prime</span>}
        title="FREE, faster delivery on millions of items"
        link="Try Prime Shipping Access"
        onClick={onOpenPrime}
        forceState={forceState}
      />
    ) : (
      <OfferRow
        key="card"
        logo={<img className={styles.logoIcon} src={creditCardIcon} alt="" />}
        title="Get $60 off instantly"
        link="Upon approval for the Amazon Visa"
        onClick={onOpenCard}
      />
    ),
  )

  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        Ways to save money and time
      </h2>
      {/* A divider goes between rows (only when both offers show). */}
      {rows.flatMap((row, i) => (i === 0 ? [row] : [<hr key={`divider-${i}`} className={styles.divider} />, row]))}
    </section>
  )
}

type OfferRowProps = {
  logo: ReactNode
  title: string
  link: string
  onClick?: () => void
  forceState?: 'pressed' | 'focus'
}

// One offer row. The whole row is a single button.
function OfferRow({ logo, title, link, onClick, forceState }: OfferRowProps) {
  // Pressed state: true while a finger is down on the row.
  const [pressed, setPressed] = useState(false)
  // The row will change its state back to default (finger lifted, slid off, or the touch was cancelled).
  const release = () => setPressed(false)
  // Each line adds the look for one state when that state is on.
  const className = [
    styles.row,
    // Pressed look (light gray background): while a finger is down, or forced for the States page.
    (pressed || forceState === 'pressed') && styles.pressed,
    // Focus ring forced for the States page (real keyboard focus is handled in the CSS).
    forceState === 'focus' && styles.focus,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={className}
      // A tap opens this offer.
      onClick={onClick}
      // Finger down: the row will change its state to pressed (right-clicks are ignored).
      onPointerDown={(e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || e.button === 0) setPressed(true)
      }}
      // Finger lifted, slid off, or touch cancelled: the row will change its state back to default.
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      <span className={styles.logo} aria-hidden="true">
        {logo}
      </span>
      <span className={styles.text}>
        <span className={styles.rowTitle}>{title}</span>
        <span className={styles.rowLink}>{link}</span>
      </span>
      <img className={styles.chevron} src={chevronIcon} alt="" />
    </button>
  )
}
