/*
  Demo page for the Amazon cart redesign (/amazon-empty-cart-redesign).
  Two views: "Screen" (the full redesigned screen) and "States" (every component's states).
  Switch with ?view=states or the demo controls.
*/
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PhoneFrame } from '../../src/PhoneFrame'
import { DemoButton, DemoSwitch, DemoToggle } from '../../src/DemoControls'
import { ButtonStates } from './states/ButtonStates'
import { LayoutComponentsStates } from './states/LayoutComponentsStates'
import { ToastStates } from './states/ToastStates'
import { ProductCardStates } from './states/ProductCardStates'
import { SavedItemCardStates } from './states/SavedItemCardStates'
import { WaysToSaveCardStates } from './states/WaysToSaveCardStates'
import { ToastProvider } from '../components/Toast'
import { CartScreen } from './CartScreen'
import '../tokens.css'
import styles from './AmazonCartDemo.module.css'

type View = 'screen' | 'states'

export default function AmazonCartDemo() {
  const [params, setParams] = useSearchParams()
  const view: View = params.get('view') === 'states' ? 'states' : 'screen'
  const setView = (v: View) => setParams(v === 'states' ? { view: 'states' } : {}, { replace: true })
  const [simulateError, setSimulateError] = useState(false)
  const [itemUnavailable, setItemUnavailable] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  return (
    <PhoneFrame
      controls={
        <>
          <p className={styles.disclaimer}>Unofficial redesign concept. Not affiliated with Amazon.</p>
          <DemoSwitch
            label="View"
            value={view}
            options={[
              ['screen', 'Screen'],
              ['states', 'States'],
            ]}
            onChange={setView}
          />
          <DemoToggle label="Simulate error" checked={simulateError} onChange={setSimulateError} />
          <DemoToggle label="Item unavailable" checked={itemUnavailable} onChange={setItemUnavailable} />
          {view === 'screen' && <DemoButton label="Reset screen" onClick={() => setResetKey((k) => k + 1)} />}
        </>
      }
    >
      <div data-app="amazon" className={styles.app}>
        {view === 'screen' ? (
          <CartScreen key={resetKey} simulateError={simulateError} itemUnavailable={itemUnavailable} />
        ) : (
          <ToastProvider>
            <main className={styles.states}>
              <ButtonStates simulateError={simulateError} />
              <ToastStates />
              <ProductCardStates simulateError={simulateError} />
              <SavedItemCardStates itemUnavailable={itemUnavailable} />
              <WaysToSaveCardStates />
              <LayoutComponentsStates />
            </main>
          </ToastProvider>
        )}
      </div>
    </PhoneFrame>
  )
}
