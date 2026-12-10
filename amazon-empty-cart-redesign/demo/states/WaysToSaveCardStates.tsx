/*
  States view for WaysToSaveCard.
*/
import { useState } from 'react'
import { WaysToSaveCard, type Offer } from '../../components/WaysToSaveCard'
import styles from './States.module.css'

type Cell = { name: string; offers?: Offer[]; loading?: boolean; forceState?: 'pressed' | 'focus'; note?: string }

const cells: Cell[] = [
  { name: 'Both offers', offers: ['prime', 'card'] },
  { name: 'Already a Prime member', offers: ['card'] },
  { name: 'Already has the card', offers: ['prime'] },
  { name: 'Has both', offers: [], note: 'Whole card hidden: nothing renders below.' },
  { name: 'Loading', loading: true, note: 'Hidden until offers load: nothing renders below.' },
  { name: 'Row pressed (Prime row)', offers: ['prime', 'card'], forceState: 'pressed' },
  { name: 'Row focus (Prime row)', offers: ['prime', 'card'], forceState: 'focus' },
]

export function WaysToSaveCardStates() {
  const [tapped, setTapped] = useState('')
  const openPrime = () => setTapped('Opened Prime Shipping Access page (placeholder)')
  const openCard = () => setTapped('Opened Amazon Visa application (placeholder)')

  return (
    <section className={styles.component} aria-labelledby="waystosave-states">
      <h2 id="waystosave-states" className={styles.componentTitle}>
        WaysToSaveCard
      </h2>
      <p className={styles.note} aria-live="polite">
        {tapped || 'Tap a row to open its page.'}
      </p>
      {cells.map(({ name, offers, loading, forceState, note }) => (
        <div key={name} className={styles.group}>
          <h3 className={styles.groupTitle}>{name}</h3>
          {note && <p className={styles.note}>{note}</p>}
          <div className={styles.stretch}>
            <WaysToSaveCard
              offers={offers}
              loading={loading}
              forceState={forceState}
              onOpenPrime={openPrime}
              onOpenCard={openCard}
            />
          </div>
        </div>
      ))}
    </section>
  )
}
