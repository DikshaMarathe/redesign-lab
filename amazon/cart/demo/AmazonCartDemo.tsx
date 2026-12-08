/*
  Demo page for the Amazon cart redesign (/amazon/cart).
  Components are added here one at a time, each with a "States" view.
*/
import { PhoneFrame } from '../../../src/PhoneFrame'
import styles from './AmazonCartDemo.module.css'

export default function AmazonCartDemo() {
  return (
    <PhoneFrame>
      <main className={styles.page}>
        <p className={styles.disclaimer}>Unofficial redesign concept. Not affiliated with Amazon.</p>
      </main>
    </PhoneFrame>
  )
}
