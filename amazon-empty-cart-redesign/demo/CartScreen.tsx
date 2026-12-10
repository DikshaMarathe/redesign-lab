/*
  The full redesigned Amazon cart screen (empty cart).
  Layout (amazon-empty-cart-redesign/CLAUDE.md): AppHeader → EmptyCartState → WaysToSaveCard → Saved for later →
  Pick up where you left off → BottomNav (fixed). 32px between sections, 16px side margins.

  Taps that would leave this screen (Home, product page, Compare, See all, Prime, Visa)
  open a demo placeholder page with a Back button.
*/
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { AppHeader } from '../components/AppHeader'
import { BottomNav } from '../components/BottomNav'
import { EmptyCartState } from '../components/EmptyCartState'
import { ToastProvider } from '../components/Toast'
import { WaysToSaveCard } from '../components/WaysToSaveCard'
import { PlaceholderPage } from './PlaceholderPage'
import { recommendedProducts } from './products'
import { savedItems } from './savedItems'
import { ProductRow } from './sections/ProductRow'
import { SavedForLater } from './sections/SavedForLater'
import styles from './CartScreen.module.css'

const NETWORK_MS = 800 // simulated server time for Add to cart / Move to cart
const LOAD_MS = 600 // simulated load for the product row

type CartScreenProps = {
  simulateError: boolean
  itemUnavailable: boolean
}

export function CartScreen({ simulateError, itemUnavailable }: CartScreenProps) {
  const [placeholder, setPlaceholder] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [navHeight, setNavHeight] = useState(0)
  const nav = useRef<HTMLDivElement>(null)

  // The product row "arrives" shortly after the screen opens.
  useEffect(() => {
    const t = window.setTimeout(() => setLoaded(true), LOAD_MS)
    return () => window.clearTimeout(t)
  }, [])

  // BottomNav is fixed; measure it so content and toasts sit above it (it grows with the home indicator).
  useLayoutEffect(() => {
    const el = nav.current
    if (!el) return
    const update = () => setNavHeight(el.getBoundingClientRect().height)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const network = () =>
    new Promise<void>((resolve, reject) =>
      window.setTimeout(() => (simulateError ? reject(new Error('demo')) : resolve()), NETWORK_MS),
    )
  const moveToCart = () => new Promise<void>((resolve) => window.setTimeout(resolve, NETWORK_MS))

  const style = { '--bottom-nav-height': `${navHeight}px` } as CSSProperties

  return (
    <div className={styles.screen} style={style}>
      <ToastProvider>
        <AppHeader />
        <main className={styles.content}>
          <EmptyCartState onContinueShopping={() => setPlaceholder('Home')} />

          {/* Shown with the screen: loading it late here would push everything below it down. */}
          <WaysToSaveCard
            onOpenPrime={() => setPlaceholder('Prime Shipping Access')}
            onOpenCard={() => setPlaceholder('Amazon Visa application')}
          />

          <SavedForLater
            items={savedItems}
            allUnavailable={itemUnavailable}
            moveToCart={moveToCart}
            onOpen={(item) => setPlaceholder(`Product page: ${item.title}`)}
            onCompare={(item) => setPlaceholder(`Compare with similar items: ${item.title}`)}
          />

          <ProductRow
            status={loaded ? 'loaded' : 'loading'}
            products={recommendedProducts}
            onSeeAll={() => setPlaceholder('Pick up where you left off: all items')}
            onOpen={(p) => setPlaceholder(`Product page: ${p.title}`)}
            onAddToCart={network}
            onSeeSimilar={(p) => setPlaceholder(`Similar items: ${p.title}`)}
          />

        </main>
        <div ref={nav} className={styles.nav}>
          <BottomNav />
        </div>
      </ToastProvider>
      {placeholder && <PlaceholderPage title={placeholder} onBack={() => setPlaceholder(null)} />}
    </div>
  )
}
