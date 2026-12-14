/*
  EmptyCartState — Amazon cart redesign. Figma: EmptyCartState (node 12:747).
  Its own light container, so it never reads as part of the offers below.

  Usage:
    <EmptyCartState onContinueShopping={() => navigate('/home')} />

  What it is: the message shown when the cart has nothing in it, with one way forward.
  States: none of its own. It always looks the same.
  The "Continue shopping" button has Button's states (pressed, keyboard focus).
  There is no hover state: the design is mobile only.
*/
import { Button } from '../Button'
import illustration from './assets/illustration.png'
import styles from './EmptyCartState.module.css'

type EmptyCartStateProps = {
  onContinueShopping?: () => void
}

export function EmptyCartState({ onContinueShopping }: EmptyCartStateProps) {
  return (
    <section className={styles.container} aria-labelledby="empty-cart-title">
      <div className={styles.message}>
        {/* Decorative cart picture; screen readers skip it. */}
        <img className={styles.illustration} src={illustration} alt="" />
        <div className={styles.text}>
          <h2 id="empty-cart-title" className={styles.title}>
            Your Amazon Cart is empty
          </h2>
          <p className={styles.subtitle}>Nothing in here. Only possibilities.</p>
        </div>
      </div>
      <div className={styles.action}>
        {/* The one action: leaves the cart to keep shopping. */}
        <Button variant="primary" size="md" label="Continue shopping" onClick={onContinueShopping} />
      </div>
    </section>
  )
}
