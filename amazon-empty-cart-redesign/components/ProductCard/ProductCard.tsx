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

const SUCCESS_MS = 1000

/** 2731 → "2.7k", 1250000 → "1.3M", 980 → "980". */
export function shortCount(n: number) {
  const fmt = (v: number, unit: string) => `${Number(v.toFixed(1))}${unit}`
  if (n >= 1_000_000) return fmt(n / 1_000_000, 'M')
  if (n >= 1_000) return fmt(n / 1_000, 'k')
  return String(n)
}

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
  if (props.loading) return <ProductCardSkeleton />
  return <LoadedCard {...props} />
}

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

type AddState = 'idle' | 'loading' | 'success' | 'error'

function LoadedCard(p: LoadedProps) {
  const toast = useToast()
  const [pressed, setPressed] = useState(false)
  const [image, setImage] = useState<'loading' | 'loaded' | 'missing'>(p.imageSrc ? 'loading' : 'missing')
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

  useEffect(() => setImage(p.imageSrc ? 'loading' : 'missing'), [p.imageSrc])

  const addToCart = async () => {
    if (!p.onAddToCart) return
    setAdd('loading')
    try {
      await p.onAddToCart()
      if (!mounted.current) return
      setAdd('success')
      toast.show({ type: 'confirmation', message: 'Added to cart' })
      timer.current = window.setTimeout(() => mounted.current && setAdd('idle'), SUCCESS_MS)
    } catch {
      if (!mounted.current) return
      setAdd('error')
      toast.show({ type: 'error', message: 'Couldn’t add to cart. Try again.' })
    }
  }

  const imageState = p.forceState === 'image-loading' ? 'loading' : image
  const isDeal = p.discountPercent != null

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

  const cardClass = [
    styles.card,
    (pressed || p.forceState === 'pressed') && styles.pressed,
    p.forceState === 'focus' && styles.focus,
    p.outOfStock && styles.outOfStock,
  ]
    .filter(Boolean)
    .join(' ')

  const release = () => setPressed(false)

  return (
    <div className={cardClass}>
      {/* Covers the whole card except the button; carries the screen-reader label. */}
      <button
        type="button"
        className={styles.open}
        aria-label={screenReaderLabel(p)}
        onClick={p.onOpen}
        onPointerDown={(e: PointerEvent) => {
          if (e.pointerType !== 'mouse' || e.button === 0) setPressed(true)
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
      />

      <div className={styles.photo} aria-hidden="true">
        {imageState === 'missing' ? (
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
          <img
            className={`${styles.image} ${imageState === 'loaded' ? styles.imageLoaded : ''}`}
            src={p.forceState === 'image-loading' ? undefined : p.imageSrc}
            alt=""
            ref={(img) => {
              if (img?.complete && img.naturalWidth > 0 && image === 'loading') setImage('loaded')
            }}
            onLoad={() => setImage('loaded')}
            onError={() => setImage('missing')}
          />
        )}
      </div>

      <div className={styles.info} aria-hidden="true">
        <p className={styles.title}>{p.title}</p>
        <div className={styles.rating}>
          {p.rating != null ? (
            <>
              <img className={styles.star} src={starIcon} alt="" />
              <span className={styles.ratingValue}>{p.rating}</span>
              {p.reviewCount != null && <span className={styles.ratingCount}>({shortCount(p.reviewCount)})</span>}
            </>
          ) : (
            <span className={styles.ratingValue}>New</span>
          )}
        </div>
        <div className={styles.price}>
          <span className={styles.priceValue}>{p.price}</span>
          {isDeal && <span className={styles.badge}>-{p.discountPercent}%</span>}
        </div>
        <p className={styles.meta}>{meta}</p>
      </div>

      <div className={styles.action}>
        {p.outOfStock ? (
          <Button variant="secondary" size="sm" label="See similar" onClick={p.onSeeSimilar} />
        ) : (
          <Button
            variant="primary"
            size="sm"
            label={add === 'error' ? 'Try again' : 'Add to cart'}
            loading={add === 'loading'}
            success={add === 'success'}
            onClick={addToCart}
          />
        )}
      </div>
    </div>
  )
}
