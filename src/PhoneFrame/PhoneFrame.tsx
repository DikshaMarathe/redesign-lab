/*
  PhoneFrame: shows a demo page at phone size (390px wide).
  On a computer it draws a phone-shaped frame; on a real phone it fills the screen.

  Usage:
    <PhoneFrame>
      <MyScreen />
    </PhoneFrame>
*/
import type { ReactNode } from 'react'
import styles from './PhoneFrame.module.css'

type PhoneFrameProps = {
  children: ReactNode
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div className={styles.stage}>
      <div className={styles.device}>
        <div className={styles.screen}>{children}</div>
      </div>
    </div>
  )
}
