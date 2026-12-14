/*
  Demo page for the Amazon cart redesign (/amazon-empty-cart-redesign).
  Shows only the redesigned screen in the phone frame. Every component's states are on
  their own page (/amazon-empty-cart-redesign/components), linked from the demo controls.
*/
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { PhoneFrame } from '../../src/PhoneFrame'
import { DemoButton, DemoLink, DemoToggle } from '../../src/DemoControls'
import { CartScreen } from './CartScreen'
import '../tokens.css'
import styles from './AmazonCartDemo.module.css'

export default function AmazonCartDemo() {
  const [params] = useSearchParams()
  const [simulateError, setSimulateError] = useState(false)
  const [itemUnavailable, setItemUnavailable] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  // Old links to the States view (?view=states) now open the Component states page.
  if (params.get('view') === 'states') return <Navigate to="components" replace />

  return (
    <PhoneFrame
      controls={
        <>
          <p className={styles.disclaimer}>Unofficial redesign concept. Not affiliated with Amazon.</p>
          <DemoLink label="All components" to="components" />
          <DemoToggle label="Simulate error" checked={simulateError} onChange={setSimulateError} />
          <DemoToggle label="Item unavailable" checked={itemUnavailable} onChange={setItemUnavailable} />
          <DemoButton label="Reset screen" onClick={() => setResetKey((k) => k + 1)} />
        </>
      }
    >
      <div data-app="amazon" className={styles.app}>
        <CartScreen key={resetKey} simulateError={simulateError} itemUnavailable={itemUnavailable} />
      </div>
    </PhoneFrame>
  )
}
