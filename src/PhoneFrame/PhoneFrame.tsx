/*
  PhoneFrame: shows a demo page at phone size (390px wide).
  On a computer it draws a phone-shaped frame; on a real phone it fills the screen.
  `controls` are demo-only controls (view switch, "Simulate error"...). They sit beside
  the frame on a computer and in a separate bar above the screen on a phone.

  Usage:
    <PhoneFrame controls={<DemoControls />}>
      <MyScreen />
    </PhoneFrame>
*/
import type { ReactNode } from 'react'
import styles from './PhoneFrame.module.css'

type PhoneFrameProps = {
  children: ReactNode
  controls?: ReactNode
}

export function PhoneFrame({ children, controls }: PhoneFrameProps) {
  return (
    <div className={styles.stage}>
      {controls && (
        <aside className={styles.controls} aria-label="Demo controls">
          <p className={styles.controlsTitle}>Demo controls</p>
          {controls}
        </aside>
      )}
      <div className={styles.device}>
        <div className={styles.screen}>
          <div className={styles.scroller}>{children}</div>
        </div>
      </div>
    </div>
  )
}
