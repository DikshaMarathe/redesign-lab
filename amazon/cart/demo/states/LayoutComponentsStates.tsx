/*
  States view for EmptyCartState, SectionHeader, AppHeader and BottomNav.
  These are built exactly as designed, with no extra states, so each is shown once.
*/
import { useState } from 'react'
import { AppHeader } from '../../components/AppHeader'
import { BottomNav } from '../../components/BottomNav'
import { EmptyCartState } from '../../components/EmptyCartState'
import { SectionHeader } from '../../components/SectionHeader'
import styles from './States.module.css'

export function LayoutComponentsStates() {
  const [tapped, setTapped] = useState('')

  return (
    <>
      <section className={styles.component} aria-labelledby="appheader-states">
        <h2 id="appheader-states" className={styles.componentTitle}>
          AppHeader
        </h2>
        <div className={styles.fullBleed}>
          <AppHeader />
        </div>
      </section>

      <section className={styles.component} aria-labelledby="emptycart-states">
        <h2 id="emptycart-states" className={styles.componentTitle}>
          EmptyCartState
        </h2>
        <p className={styles.note}>“Continue shopping” opens Home. In the demo, Home is a placeholder.</p>
        <EmptyCartState onContinueShopping={() => setTapped('Continue shopping → Home (placeholder)')} />
      </section>

      <section className={styles.component} aria-labelledby="sectionheader-states">
        <h2 id="sectionheader-states" className={styles.componentTitle}>
          SectionHeader
        </h2>
        <div className={styles.group}>
          <h3 className={styles.groupTitle}>Without link</h3>
          <div className={styles.stretch}>
            <SectionHeader title="Saved for later (1)" />
          </div>
        </div>
        <div className={styles.group}>
          <h3 className={styles.groupTitle}>With link</h3>
          <div className={styles.stretch}>
            <SectionHeader
              title="Saved for later"
              linkLabel="See all"
              onLinkClick={() => setTapped('See all (placeholder)')}
            />
          </div>
        </div>
      </section>

      <section className={styles.component} aria-labelledby="bottomnav-states">
        <h2 id="bottomnav-states" className={styles.componentTitle}>
          BottomNav
        </h2>
        <div className={styles.fullBleed}>
          <BottomNav />
        </div>
      </section>

      <p className={styles.note} role="status">
        {tapped && `Tapped: ${tapped}`}
      </p>
    </>
  )
}
