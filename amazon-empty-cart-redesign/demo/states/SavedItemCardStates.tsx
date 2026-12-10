/*
  States view for SavedItemCard: a live "Saved for later" section (Move to cart, Delete, Undo,
  several items, last item removed) plus every card state.
*/
import { useState } from 'react'
import { SavedItemCard } from '../../components/SavedItemCard'
import { recommendedProducts } from '../products'
import { ceilingLightItem, type SavedItem } from '../savedItems'
import { SavedForLater } from '../sections/SavedForLater'
import styles from './States.module.css'

const LOADING_MS = 800

/* Several saved items: the Figma saved item plus the Figma products, for the stacked list. */
const severalItems: SavedItem[] = [
  ceilingLightItem,
  ...recommendedProducts.slice(0, 2).map(({ id, title, imageSrc, price, unitPrice }) => ({
    id: `saved-${id}`,
    title,
    imageSrc,
    price,
    unitPrice,
  })),
]

type Cell = { name: string; item?: Partial<SavedItem>; loading?: boolean; forceState?: 'pressed-photo' | 'pressed-title' | 'image-loading' }

const cells: Cell[] = [
  { name: 'Default', item: ceilingLightItem },
  { name: 'Loading', loading: true },
  { name: 'Image loading', item: ceilingLightItem, forceState: 'image-loading' },
  { name: 'Missing image', item: { ...ceilingLightItem, imageSrc: undefined } },
  {
    name: 'Long title',
    item: {
      ...ceilingLightItem,
      title:
        '2 Pack Rechargeable Motion Sensor Ceiling Light, Wireless Closet Light, Battery Operated LED Light for Stairs, Hallway and Pantry',
    },
  },
  { name: 'No social proof (shorter)', item: { ...ceilingLightItem, socialProof: undefined } },
  { name: 'Price dropped since saved', item: { ...ceilingLightItem, priceChange: { direction: 'down', amount: '$5' } } },
  { name: 'Price went up', item: { ...ceilingLightItem, priceChange: { direction: 'up', amount: '$3' } } },
  { name: 'Low stock', item: { ...ceilingLightItem, stockLeft: 3 } },
  { name: 'Unavailable', item: { ...ceilingLightItem, unavailable: true } },
  { name: 'Pressed (photo)', item: ceilingLightItem, forceState: 'pressed-photo' },
  { name: 'Pressed (title)', item: ceilingLightItem, forceState: 'pressed-title' },
]

export function SavedItemCardStates({ itemUnavailable }: { itemUnavailable: boolean }) {
  const [tapped, setTapped] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [resetKey, setResetKey] = useState(0)

  const moveToCart = () => new Promise<void>((resolve) => window.setTimeout(resolve, LOADING_MS))
  const open = (i: Partial<SavedItem>) => setTapped(`Opened product page: ${i.title} (placeholder)`)
  const compare = (i: Partial<SavedItem>) => setTapped(`Compare with similar items: ${i.title} (placeholder)`)

  const reset = () => {
    setResetKey((k) => k + 1)
    setCartCount(0)
    setTapped('')
  }

  return (
    <section className={styles.component} aria-labelledby="saveditemcard-states">
      <h2 id="saveditemcard-states" className={styles.componentTitle}>
        SavedItemCard
      </h2>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Try it: one saved item</h3>
        <p className={styles.note}>
          Move to cart or Delete: the card collapses and a toast offers Undo. Without Undo, the section collapses when
          the toast ends. Use “Item unavailable” in the demo controls for the unavailable state.
        </p>
        <div className={styles.stretch} key={`one-${resetKey}`}>
          <SavedForLater
            id="saved-one"
            items={[ceilingLightItem]}
            allUnavailable={itemUnavailable}
            moveToCart={moveToCart}
            onCartCountChange={(d) => setCartCount((c) => c + d)}
            onOpen={open}
            onCompare={compare}
          />
        </div>
      </div>

      <div className={styles.group}>
        <h3 className={styles.groupTitle}>Try it: several saved items</h3>
        <div className={styles.stretch} key={`several-${resetKey}`}>
          <SavedForLater
            id="saved-several"
            items={severalItems}
            allUnavailable={itemUnavailable}
            moveToCart={moveToCart}
            onCartCountChange={(d) => setCartCount((c) => c + d)}
            onOpen={open}
            onCompare={compare}
          />
        </div>
        <p className={styles.note} aria-live="polite">
          Cart count (badge): {cartCount}
          {tapped && <><br />{tapped}</>}
        </p>
        <button type="button" className={styles.textButton} onClick={reset}>
          Reset saved items
        </button>
      </div>

      {cells.map(({ name, item, loading, forceState }) => (
        <div key={name} className={styles.group}>
          <h3 className={styles.groupTitle}>{name}</h3>
          <div className={styles.stretch}>
            {loading ? (
              <SavedItemCard loading />
            ) : (
              <SavedItemCard
                {...(item as SavedItem)}
                forceState={forceState}
                onOpen={() => open(item!)}
                onCompare={() => compare(item!)}
                onMoveToCart={moveToCart}
                onDelete={() => setTapped('Delete tapped (static example)')}
              />
            )}
          </div>
        </div>
      ))}
    </section>
  )
}
