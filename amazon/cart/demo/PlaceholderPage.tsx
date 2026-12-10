/*
  Demo only: stands in for pages outside this redesign (Home, product page, Compare...).
  Covers the screen; Back returns to it with everything as it was.
*/
import { useEffect, useRef } from 'react'
import { Button } from '../components/Button'
import styles from './PlaceholderPage.module.css'

type PlaceholderPageProps = {
  title: string
  onBack: () => void
}

export function PlaceholderPage({ title, onBack }: PlaceholderPageProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null
    heading.current?.focus()
    return () => returnTo?.focus?.({ preventScroll: true })
  }, [])

  return (
    <div className={styles.page} role="dialog" aria-modal="true" aria-labelledby="placeholder-title">
      <p className={styles.badge}>Demo placeholder</p>
      <h2 id="placeholder-title" ref={heading} tabIndex={-1} className={styles.title}>
        {title}
      </h2>
      <p className={styles.note}>This page isn’t part of the cart redesign.</p>
      <Button variant="secondary" size="md" label="Back to cart" onClick={onBack} />
    </div>
  )
}
