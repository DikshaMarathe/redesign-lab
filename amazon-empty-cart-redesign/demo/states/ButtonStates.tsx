/*
  States view for Button: every variant × size × state, plus a working Add to cart.
*/
import { useEffect, useRef, useState } from 'react'
import { Button, type ButtonSize, type ButtonVariant } from '../../components/Button'
import { useToast } from '../../components/Toast'
import styles from './States.module.css'

type Cell = {
  name: string
  props: { forceState?: 'pressed' | 'focus'; disabled?: boolean; loading?: boolean; success?: boolean }
}

const commonStates: Cell[] = [
  { name: 'Default', props: {} },
  { name: 'Pressed', props: { forceState: 'pressed' } },
  { name: 'Focus', props: { forceState: 'focus' } },
  { name: 'Disabled', props: { disabled: true } },
]

const primaryOnly: Cell[] = [
  { name: 'Loading', props: { loading: true } },
  { name: 'Success', props: { success: true } },
]

const variants: ButtonVariant[] = ['primary', 'secondary', 'tertiary']
const sizes: ButtonSize[] = ['md', 'sm']
const variantNames: Record<ButtonVariant, string> = { primary: 'Primary', secondary: 'Secondary', tertiary: 'Tertiary' }

const LOADING_MS = 800 // simulated network time
const SUCCESS_MS = 1000 // spec: "✓ Added" held 1s

type AddState = 'idle' | 'loading' | 'success' | 'error'

/** Working Add to cart: pressed → loading → "✓ Added" (1s) → back to "Add to cart". */
function AddToCartDemo({ simulateError }: { simulateError: boolean }) {
  const [state, setState] = useState<AddState>('idle')
  const toast = useToast()
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const add = () => {
    setState('loading')
    timer.current = window.setTimeout(() => {
      if (simulateError) {
        setState('error')
        toast.show({ type: 'error', message: 'Couldn’t add to cart. Try again.' })
        return
      }
      setState('success')
      toast.show({ type: 'confirmation', message: 'Added to cart' }) // same moment as "✓ Added"
      timer.current = window.setTimeout(() => setState('idle'), SUCCESS_MS)
    }, LOADING_MS)
  }

  return (
    <Button
      variant="primary"
      label={state === 'error' ? 'Try again' : 'Add to cart'}
      loading={state === 'loading'}
      success={state === 'success'}
      onClick={add}
    />
  )
}

export function ButtonStates({ simulateError }: { simulateError: boolean }) {
  return (
    <section className={styles.component} aria-labelledby="button-states">
      <h2 id="button-states" className={styles.componentTitle}>
        Button
      </h2>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Try it: Add to cart</h3>
        <p className={styles.note}>Use “Simulate error” in the demo controls to see “Try again”.</p>
        <AddToCartDemo simulateError={simulateError} />
      </div>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Out of stock</h3>
        <Button variant="secondary" label="See similar" />
      </div>

      {variants.map((variant) =>
        sizes.map((size) => (
          <div key={`${variant}-${size}`} className={styles.group}>
            <h3 className={styles.groupTitle}>
              {variantNames[variant]} · {size}
            </h3>
            <div className={styles.grid}>
              {[...commonStates, ...(variant === 'primary' ? primaryOnly : [])].map(({ name, props }) => (
                <div key={name} className={styles.cell}>
                  <span className={styles.caption}>{name}</span>
                  <Button variant={variant} size={size} label="Add to cart" {...props} />
                </div>
              ))}
            </div>
          </div>
        )),
      )}
    </section>
  )
}
