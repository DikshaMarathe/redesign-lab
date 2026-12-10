/*
  EmptyCartState — Amazon cart redesign. Figma: EmptyCartState (node 12:747).
  Its own light container, so it never reads as part of the offers below.

  Usage:
    <EmptyCartState onContinueShopping={() => navigate('/home')} />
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
        <img className={styles.illustration} src={illustration} alt="" />
        <div className={styles.text}>
          <h2 id="empty-cart-title" className={styles.title}>
            Your Amazon Cart is empty
          </h2>
          <p className={styles.subtitle}>Nothing in here. Only possibilities.</p>
        </div>
      </div>
      <div className={styles.action}>
        <Button variant="primary" size="md" label="Continue shopping" onClick={onContinueShopping} />
      </div>
    </section>
  )
}
