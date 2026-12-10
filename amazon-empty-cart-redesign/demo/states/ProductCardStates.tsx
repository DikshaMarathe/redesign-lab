/*
  States view for ProductCard: every card state, plus the row (swipe, peek, error, empty).
*/
import { useRef, useState } from 'react'
import { ProductCard } from '../../components/ProductCard'
import { recommendedProducts, type Product } from '../products'
import { ProductRow } from '../sections/ProductRow'
import styles from './States.module.css'

const [deal, regular] = recommendedProducts
const LOADING_MS = 800

type Cell = { name: string; product: Partial<Product>; forceState?: 'pressed' | 'focus' | 'image-loading'; loading?: boolean }

const cells: Cell[] = [
  { name: 'Deal', product: deal },
  { name: 'Regular', product: regular },
  { name: 'Loading', product: {}, loading: true },
  { name: 'Image loading', product: regular, forceState: 'image-loading' },
  { name: 'Missing image', product: { ...regular, imageSrc: undefined } },
  {
    name: 'Long title',
    product: { ...regular, title: 'Kraft Gift Boxes with Lids, 20 Pack, 8x8x4 Inches, Brown Paper Boxes for Gifts' },
  },
  { name: 'No rating yet', product: { ...regular, rating: undefined, reviewCount: undefined } },
  { name: 'Large review count', product: { ...regular, reviewCount: 1_250_000 } },
  { name: 'Low stock', product: { ...regular, stockLeft: 3 } },
  { name: 'Low stock (deal)', product: { ...deal, stockLeft: 3 } },
  { name: 'Out of stock', product: { ...regular, outOfStock: true } },
  { name: 'Pressed', product: deal, forceState: 'pressed' },
  { name: 'Focus', product: deal, forceState: 'focus' },
]

export function ProductCardStates({ simulateError }: { simulateError: boolean }) {
  const [tapped, setTapped] = useState('')
  const [rowStatus, setRowStatus] = useState<'loaded' | 'loading' | 'error'>('error')
  const timer = useRef<number | undefined>(undefined)

  const addToCart = () =>
    new Promise<void>((resolve, reject) =>
      window.setTimeout(() => (simulateError ? reject(new Error('demo')) : resolve()), LOADING_MS),
    )
  const open = (p: Partial<Product>) => setTapped(`Opened product page: ${p.title} (placeholder)`)
  const similar = (p: Partial<Product>) => setTapped(`See similar: ${p.title} (placeholder)`)

  const retry = () => {
    setRowStatus('loading')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setRowStatus('loaded'), 1500)
  }

  return (
    <section className={styles.component} aria-labelledby="productcard-states">
      <h2 id="productcard-states" className={styles.componentTitle}>
        ProductCard
      </h2>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Try it: the row</h3>
        <p className={styles.note}>
          Swipe sideways: cards snap and the next one peeks in. Tap a card to open it, or Add to cart (“Simulate
          error” works here too).
        </p>
        <div className={styles.stretch}>
          <ProductRow
            id="row-live"
            status="loaded"
            products={recommendedProducts}
            onOpen={open}
            onAddToCart={addToCart}
            onSeeSimilar={similar}
          />
        </div>
        <p className={styles.note} aria-live="polite">
          {tapped}
        </p>
      </div>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Row can’t load</h3>
        <p className={styles.note}>“Try again” shows the loading cards, then the items.</p>
        <div className={styles.stretch}>
          <ProductRow id="row-error" status={rowStatus} products={recommendedProducts} onRetry={retry} onAddToCart={addToCart} onOpen={open} />
        </div>
        {rowStatus === 'loaded' && (
          <button type="button" className={styles.textButton} onClick={() => setRowStatus('error')}>
            Reset to error
          </button>
        )}
      </div>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>No items</h3>
        <p className={styles.note}>The whole section, header included, is hidden: nothing renders below.</p>
        <ProductRow id="row-empty" status="loaded" products={[]} />
      </div>

      <div className={styles.cardGrid}>
        {cells.map(({ name, product, forceState, loading }) => (
          <div key={name} className={styles.cell}>
            <span className={styles.caption}>{name}</span>
            {loading ? (
              <ProductCard loading />
            ) : (
              <ProductCard
                {...(product as Product)}
                forceState={forceState}
                onOpen={() => open(product)}
                onAddToCart={addToCart}
                onSeeSimilar={() => similar(product)}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
