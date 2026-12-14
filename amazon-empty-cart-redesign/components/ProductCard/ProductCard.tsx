/*
  ProductCard — Amazon cart redesign. Figma: ProductCard (node 12:700).
  Fixed 168×330 so every card in a row lines up. A deal card (with discountPercent)
  shows the red badge; a regular card keeps the badge's space so heights never change.
  Must be inside <ToastProvider> (Add to cart shows a toast).

  Usage:
    <ProductCard
      title="YALTOON Christmas Gift Bags, 22pcs Assorted Sizes"
      imageSrc={giftBags}
      price="$17.99" discountPercent={25} oldPrice="$23.99" unitPrice="$0.82/count"
      rating={4.6} reviewCount={2731}
      onOpen={() => openProduct(id)}
      onAddToCart={() => api.addToCart(id)}   // returns a Promise; reject to show the error
    />
    <ProductCard loading />                    // gray placeholder until data arrives

  Kinds of card (set by the data passed in):
  - Deal:          has discountPercent. Shows the red "-25%" badge and the struck-through old price.
  - Regular:       no discountPercent. The badge's space is kept empty so every card is the same height.
  - No rating yet: no rating. Shows "New" instead of the star and count.
  - Low stock:     has stockLeft. The gray line reads "Only 3 left" in red instead of the unit price.
  - Out of stock:  outOfStock. The photo fades and the button becomes "See similar".

  States (what the card is doing):
  - Placeholder (loading): loading is passed. Gray blocks stand in for the photo, text and button
                 until the product data arrives.
  - Image loading: the data is here but the photo hasn't downloaded yet. The gray photo box shows,
                 then the photo fades in.
  - Missing image: there is no photo, or it failed to load. A small picture icon shows instead.
  - Default:     everything loaded; nothing is happening.
  - Pressed:     a finger is down on the card (anywhere except the button). The whole card dims slightly.
  - Focus:       the card was reached with the keyboard (Tab). A blue ring appears around it.
  - Adding:      Add to cart was tapped. The button shows a spinner (Button's loading state).
  - Added:       adding worked. The button shows "✓ Added" for 1s and an "Added to cart" toast appears.
  - Add failed:  adding failed. An error toast appears and the button reads "Try again".
  There is no hover state: the design is mobile only.
*/
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Button } from '../Button'
import { useToast } from '../Toast'
import starIcon from './assets/star-filled.svg'
import styles from './ProductCard.module.css'

type LoadedProps = {
  loading?: false
  title: string
  imageSrc?: string
  price: string
  /** Makes it a deal card: shows the badge, e.g. 25 → "-25%". */
  discountPercent?: number
  /** Deal cards: struck-through old price. */
  oldPrice?: string
  unitPrice?: string
  /** Leave out for "New" (no rating yet). */
  rating?: number
  reviewCount?: number
  /** Low stock: meta line reads "Only N left" in red, replacing the unit price. */
  stockLeft?: number
  outOfStock?: boolean
  onOpen?: () => void
  onAddToCart?: () => Promise<void>
  onSeeSimilar?: () => void
  /** Demo only: render a state statically (for the States view). */
  forceState?: 'pressed' | 'focus' | 'image-loading'
}

export type ProductCardProps = LoadedProps | { loading: true }

// How long the button shows "✓ Added" before going back to "Add to cart".
const SUCCESS_MS = 1000

/** 2731 → "2.7k", 1250000 → "1.3M", 980 → "980". */
export function shortCount(n: number) {
  const fmt = (v: number, unit: string) => `${Number(v.toFixed(1))}${unit}`
  if (n >= 1_000_000) return fmt(n / 1_000_000, 'M')
  if (n >= 1_000) return fmt(n / 1_000, 'k')
  return String(n)
}

// What screen readers hear for the whole card: title, price, rating and stock.
function screenReaderLabel(p: LoadedProps) {
  const parts = [`${p.title}.`]
  parts.push(
    p.discountPercent
      ? `${p.price}, ${p.discountPercent}% off${p.oldPrice ? `, was ${p.oldPrice}` : ''}.`
      : `${p.price}.`,
  )
  parts.push(
    p.rating != null
      ? `Rated ${p.rating} out of 5${p.reviewCount != null ? `, ${p.reviewCount.toLocaleString('en-US')} reviews` : ''}.`
      : 'New.',
  )
  if (p.outOfStock) parts.push('Out of stock.')
  else if (p.stockLeft != null) parts.push(`Only ${p.stockLeft} left.`)
  return parts.join(' ')
}

export function ProductCard(props: ProductCardProps) {
  // Placeholder state: while loading, show the gray placeholder card instead of the product.
  if (props.loading) return <ProductCardSkeleton />
  return <LoadedCard {...props} />
}

// Placeholder state: gray blocks the same size as the real card, so nothing jumps when the data arrives.
function ProductCardSkeleton() {
  return (
    <div className={`${styles.card} ${styles.skeleton}`} aria-busy="true" aria-label="Loading item">
      <div className={styles.photo} />
      <div className={styles.info}>
        <span className={styles.bone} style={{ width: '100%' }} />
        <span className={styles.bone} style={{ width: '70%' }} />
        <span className={styles.bone} style={{ width: '45%' }} />
        <span className={`${styles.bone} ${styles.boneLarge}`} style={{ width: '55%' }} />
        <span className={styles.bone} style={{ width: '65%' }} />
      </div>
      <span className={`${styles.bone} ${styles.boneButton}`} />
    </div>
  )
}

// Add to cart states: idle ("Add to cart"), loading (spinner), success ("✓ Added"), error ("Try again").
type AddState = 'idle' | 'loading' | 'success' | 'error'

function LoadedCard(p: LoadedProps) {
  const toast = useToast()
  // Pressed state: true while a finger is down on the card.
  const [pressed, setPressed] = useState(false)
  // Photo state: loading (gray box), loaded (photo shown) or missing (picture icon).
  // Starts as loading if there is a photo, or missing if there isn't.
  const [image, setImage] = useState<'loading' | 'loaded' | 'missing'>(p.imageSrc ? 'loading' : 'missing')
  // Add to cart state. Starts as idle.
  const [add, setAdd] = useState<AddState>('idle')
  const timer = useRef<number | undefined>(undefined)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      window.clearTimeout(timer.current)
    }
  }, [])

  // A new photo was passed in: the photo will change its state to loading (or missing if there's none).
  useEffect(() => setImage(p.imageSrc ? 'loading' : 'missing'), [p.imageSrc])

  // Add to cart tapped.
  const addToCart = async () => {
    if (!p.onAddToCart) return
    // The button will change its state to loading (spinner).
    setAdd('loading')
    try {
      await p.onAddToCart()
      if (!mounted.current) return
      // It worked: the button will change its state to success ("✓ Added")...
      setAdd('success')
      // ...and an "Added to cart" toast appears at the same moment.
      toast.show({ type: 'confirmation', message: 'Added to cart' })
      // After 1s, the button will change its state back to idle ("Add to cart").
      timer.current = window.setTimeout(() => mounted.current && setAdd('idle'), SUCCESS_MS)
    } catch {
      if (!mounted.current) return
      // It failed: the button will change its state to error ("Try again")...
      setAdd('error')
      // ...and an error toast appears.
      toast.show({ type: 'error', message: 'Couldn’t add to cart. Try again.' })
    }
  }

  // The photo state to show (the States page can force "loading").
  const imageState = p.forceState === 'image-loading' ? 'loading' : image
  // Deal card if a discount is given; otherwise a regular card.
  const isDeal = p.discountPercent != null

  // The gray line under the price: old price (deal cards) · unit price, or "Only N left" when stock is low.
  const meta = (
    <>
      {isDeal && p.oldPrice && (
        <>
          <s>{p.oldPrice}</s>
          {(p.stockLeft != null || p.unitPrice) && ' · '}
        </>
      )}
      {p.stockLeft != null ? (
        <span className={styles.lowStock}>Only {p.stockLeft} left</span>
      ) : (
        p.unitPrice
      )}
    </>
  )

  // Each line adds the look for one state when that state is on.
  const cardClass = [
    styles.card,
    // Pressed look (card dims): while a finger is down, or forced for the States page.
    (pressed || p.forceState === 'pressed') && styles.pressed,
    // Focus ring forced for the States page (real keyboard focus is handled in the CSS).
    p.forceState === 'focus' && styles.focus,
    // Out of stock look: faded photo.
    p.outOfStock && styles.outOfStock,
  ]
    .filter(Boolean)
    .join(' ')

  // The card will change its state back to default (finger lifted, slid off, or the touch was cancelled).
  const release = () => setPressed(false)

  return (
    <div className={cardClass}>
      {/* Covers the whole card except the button; carries the screen-reader label. */}
      <button
        type="button"
        className={styles.open}
        aria-label={screenReaderLabel(p)}
        // A tap on the card opens the product page.
        onClick={p.onOpen}
        // Finger down: the card will change its state to pressed (right-clicks are ignored).
        onPointerDown={(e: PointerEvent) => {
          if (e.pointerType !== 'mouse' || e.button === 0) setPressed(true)
        }}
        // Finger lifted, slid off, or touch cancelled: the card will change its state back to default.
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
      />

      <div className={styles.photo} aria-hidden="true">
        {imageState === 'missing' ? (
          // Missing image state: a small picture icon on the gray box.
          <svg className={styles.missingIcon} viewBox="0 0 24 24" width="24" height="24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
            <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="2" />
            <path
              d="M21 15l-5-5L5 21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          // Image loading state: the photo is invisible on the gray box until it has downloaded,
          // then .imageLoaded fades it in.
          <img
            className={`${styles.image} ${imageState === 'loaded' ? styles.imageLoaded : ''}`}
            src={p.forceState === 'image-loading' ? undefined : p.imageSrc}
            alt=""
            // If the photo was already downloaded (e.g. cached), the photo will change its state to loaded straight away.
            ref={(img) => {
              if (img?.complete && img.naturalWidth > 0 && image === 'loading') setImage('loaded')
            }}
            // Photo finished downloading: the photo will change its state to loaded (fades in).
            onLoad={() => setImage('loaded')}
            // Photo failed to download: the photo will change its state to missing (picture icon).
            onError={() => setImage('missing')}
          />
        )}
      </div>

      <div className={styles.info} aria-hidden="true">
        <p className={styles.title}>{p.title}</p>
        <div className={styles.rating}>
          {p.rating != null ? (
            // Rated: star, rating and short review count, e.g. ★ 4.6 (2.7k).
            <>
              <img className={styles.star} src={starIcon} alt="" />
              <span className={styles.ratingValue}>{p.rating}</span>
              {p.reviewCount != null && <span className={styles.ratingCount}>({shortCount(p.reviewCount)})</span>}
            </>
          ) : (
            // No rating yet: "New".
            <span className={styles.ratingValue}>New</span>
          )}
        </div>
        <div className={styles.price}>
          <span className={styles.priceValue}>{p.price}</span>
          {/* Deal cards only: the red discount badge. */}
          {isDeal && <span className={styles.badge}>-{p.discountPercent}%</span>}
        </div>
        <p className={styles.meta}>{meta}</p>
      </div>

      <div className={styles.action}>
        {p.outOfStock ? (
          // Out of stock: "See similar" replaces Add to cart.
          <Button variant="secondary" size="sm" label="See similar" onClick={p.onSeeSimilar} />
        ) : (
          <Button
            variant="primary"
            size="sm"
            // Reads "Try again" after a failed add; otherwise "Add to cart".
            label={add === 'error' ? 'Try again' : 'Add to cart'}
            // Spinner while adding.
            loading={add === 'loading'}
            // "✓ Added" for 1s after a successful add.
            success={add === 'success'}
            onClick={addToCart}
          />
        )}
      </div>
    </div>
  )
}
