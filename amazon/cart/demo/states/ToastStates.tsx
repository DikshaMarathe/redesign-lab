/*
  States view for Toast: the three types as designed, plus buttons that show live toasts.
*/
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Toast, useToast } from '../../components/Toast'
import styles from './States.module.css'

export function ToastStates() {
  const toast = useToast()
  const [undone, setUndone] = useState('')

  return (
    <section className={styles.component} aria-labelledby="toast-states">
      <h2 id="toast-states" className={styles.componentTitle}>
        Toast
      </h2>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Try it</h3>
        <p className={styles.note}>
          Toasts appear at the bottom. Swipe one down or sideways to dismiss it; touch and hold to pause it. A new
          toast replaces the old one.
        </p>
        <div className={styles.row}>
          <Button
            variant="secondary"
            size="sm"
            label="Added to cart"
            onClick={() => toast.show({ type: 'confirmation', message: 'Added to cart' })}
          />
          <Button
            variant="secondary"
            size="sm"
            label="Moved to cart"
            onClick={() => {
              setUndone('')
              toast.show({
                type: 'undo',
                message: 'Moved to cart',
                onUndo: () => setUndone('Undo tapped: move to cart reversed'),
              })
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            label="Removed"
            onClick={() => {
              setUndone('')
              toast.show({
                type: 'undo',
                message: 'Removed',
                onUndo: () => setUndone('Undo tapped: removal reversed'),
              })
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            label="Error"
            onClick={() => toast.show({ type: 'error', message: 'Couldn’t add to cart. Try again.' })}
          />
        </div>
        <p className={styles.note} aria-live="polite">
          {undone}
        </p>
      </div>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Confirmation (2s)</h3>
        <div className={styles.stretch}>
          <Toast type="confirmation" message="Added to cart" />
        </div>
      </div>
      <div className={styles.group}>
        <h3 className={styles.groupTitle}>With Undo (5s)</h3>
        <div className={styles.stretch}>
          <Toast type="undo" message="Moved to cart" onUndo={() => {}} />
        </div>
      </div>
      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Error (5s)</h3>
        <div className={styles.stretch}>
          <Toast type="error" message="Couldn’t add to cart. Try again." />
        </div>
      </div>
    </section>
  )
}
