/*
  "Pick up where you left off": SectionHeader + a horizontal row of ProductCards.
  Not a Figma component — it's the screen's row (Figma layer "product-row").
  - Swipe: scrolls sideways and snaps so no card stops half-hidden; the next card peeks in at the right.
  - Error: "Couldn't load items" with a "Try again" link.
  - No items: the whole section, header included, is hidden.
*/
import { ProductCard } from '../../components/ProductCard'
import { SectionHeader } from '../../components/SectionHeader'
import type { Product } from '../products'
import styles from './ProductRow.module.css'

type ProductRowProps = {
  status: 'loading' | 'loaded' | 'error'
  products: Product[]
  onRetry?: () => void
  onOpen?: (product: Product) => void
  onAddToCart?: (product: Product) => Promise<void>
  onSeeSimilar?: (product: Product) => void
  /** Optional "See all" link in the header (as on the Figma screen). */
  onSeeAll?: () => void
  /** Unique per row on a page. */
  id?: string
}

const SKELETON_COUNT = 3

export function ProductRow({
  status,
  products,
  onRetry,
  onOpen,
  onAddToCart,
  onSeeSimilar,
  onSeeAll,
  id = 'pick-up-row',
}: ProductRowProps) {
  if (status === 'loaded' && products.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby={id}>
      <SectionHeader
        id={id}
        title="Pick up where you left off"
        linkLabel={onSeeAll ? 'See all' : undefined}
        onLinkClick={onSeeAll}
      />
      {status === 'error' ? (
        <p className={styles.error} role="alert">
          Couldn’t load items.{' '}
          <button type="button" className={styles.retry} onClick={onRetry}>
            Try again
          </button>
        </p>
      ) : (
        <ul className={styles.row} aria-busy={status === 'loading' || undefined}>
          {status === 'loading'
            ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <li key={i} className={styles.item}>
                  <ProductCard loading />
                </li>
              ))
            : products.map((product) => (
                <li key={product.id} className={styles.item}>
                  <ProductCard
                    {...product}
                    onOpen={() => onOpen?.(product)}
                    onAddToCart={onAddToCart ? () => onAddToCart(product) : undefined}
                    onSeeSimilar={() => onSeeSimilar?.(product)}
                  />
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
