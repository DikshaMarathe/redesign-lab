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
  if (loading || offers.length === 0) return null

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

function OfferRow({ logo, title, link, onClick, forceState }: OfferRowProps) {
  const [pressed, setPressed] = useState(false)
  const release = () => setPressed(false)
  const className = [
    styles.row,
    (pressed || forceState === 'pressed') && styles.pressed,
    forceState === 'focus' && styles.focus,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      onPointerDown={(e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || e.button === 0) setPressed(true)
      }}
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
