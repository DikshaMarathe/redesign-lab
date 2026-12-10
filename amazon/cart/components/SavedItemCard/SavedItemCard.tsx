/*
  SavedItemCard — Amazon cart redesign. Figma: SavedItemCard, layout=row-actions (node 12:729).
  Photo and details on top, then one row of actions:
  Delete (icon-only, tertiary), Compare (secondary), Move to cart (primary, fills the rest).

  The card shows the item and reports taps. The list it sits in removes the card,
  shows the toast and handles Undo (see demo/sections/SavedForLater.tsx).

  Usage:
    <SavedItemCard
      title="2 Pack Rechargeable Motion Sensor Ceiling Light, Wireless Closet Light"
      imageSrc={ceilingLight}
      price="$37.96" unitPrice="$18.98/count"
      socialProof="1K+ bought in past month"
      onOpen={open} onCompare={compare} onDelete={remove}
      onMoveToCart={() => api.moveToCart(id)}   // returns a Promise; button shows loading until it settles
    />
    <SavedItemCard loading />
*/
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Button } from '../Button'
import trashIcon from './assets/trash.svg'
import styles from './SavedItemCard.module.css'

export type PriceChange = { direction: 'down' | 'up'; amount: string }

type LoadedProps = {
  loading?: false
  title: string
  imageSrc?: string
  price: string
  unitPrice?: string
  /** e.g. "1K+ bought in past month". Leave out to remove the line. */
  socialProof?: string
  /** Replaces the social-proof line: "Price dropped $5 since you saved it" (green) / "went up" (gray). */
  priceChange?: PriceChange
  /** "Only N left" in red instead of "In Stock". */
  stockLeft?: number
  /** "Currently unavailable"; Move to cart disabled; Delete still works. */
  unavailable?: boolean
  onOpen?: () => void
  onCompare?: () => void
  onDelete?: () => void
  onMoveToCart?: () => Promise<void>
  /** Demo only: render a state statically (for the States view). */
  forceState?: 'pressed-photo' | 'pressed-title' | 'image-loading'
  /** Lets the list move focus to this card's title (e.g. after the card above is removed). */
  titleRef?: (el: HTMLButtonElement | null) => void
}

export type SavedItemCardProps = LoadedProps | { loading: true }

export function SavedItemCard(props: SavedItemCardProps) {
  if (props.loading) return <SavedItemCardSkeleton />
  return <LoadedCard {...props} />
}

function SavedItemCardSkeleton() {
  return (
    <div className={`${styles.card} ${styles.skeleton}`} aria-busy="true" aria-label="Loading saved item">
      <div className={styles.content}>
        <div className={styles.photo} />
        <div className={styles.info}>
          <span className={styles.bone} style={{ width: '100%' }} />
          <span className={styles.bone} style={{ width: '75%' }} />
          <span className={styles.bone} style={{ width: '55%' }} />
          <span className={`${styles.bone} ${styles.boneLarge}`} style={{ width: '50%' }} />
          <span className={styles.bone} style={{ width: '60%' }} />
        </div>
      </div>
      <div className={styles.actions}>
        <span className={`${styles.bone} ${styles.boneRound}`} />
        <span className={`${styles.bone} ${styles.bonePill}`} />
        <span className={`${styles.bone} ${styles.bonePill} ${styles.boneFill}`} />
      </div>
    </div>
  )
}

function usePress() {
  const [pressed, setPressed] = useState(false)
  const release = () => setPressed(false)
  return {
    pressed,
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || e.button === 0) setPressed(true)
      },
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
    },
  }
}

function LoadedCard(p: LoadedProps) {
  const [image, setImage] = useState<'loading' | 'loaded' | 'missing'>(p.imageSrc ? 'loading' : 'missing')
  const [moving, setMoving] = useState(false)
  const mounted = useRef(true)
  const photoPress = usePress()
  const titlePress = usePress()

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  useEffect(() => setImage(p.imageSrc ? 'loading' : 'missing'), [p.imageSrc])

  const moveToCart = async () => {
    if (!p.onMoveToCart) return
    setMoving(true)
    try {
      await p.onMoveToCart()
    } finally {
      if (mounted.current) setMoving(false)
    }
  }

  const imageState = p.forceState === 'image-loading' ? 'loading' : image

  const statusLine = p.unavailable ? (
    <span className={styles.problem}>Currently unavailable</span>
  ) : (
    <>
      {p.stockLeft != null ? (
        <span className={styles.problem}>Only {p.stockLeft} left</span>
      ) : (
        <span className={styles.inStock}>In Stock</span>
      )}
      <span className={styles.dot} aria-hidden="true">
        ·
      </span>
      <span className={styles.returns}>FREE Returns</span>
    </>
  )

  const secondLine = p.priceChange ? (
    <p className={p.priceChange.direction === 'down' ? styles.priceDropped : styles.secondary}>
      Price {p.priceChange.direction === 'down' ? 'dropped' : 'went up'} {p.priceChange.amount} since you saved it
    </p>
  ) : p.socialProof ? (
    <p className={styles.secondary}>{p.socialProof}</p>
  ) : null

  return (
    <article className={`${styles.card} ${p.unavailable ? styles.unavailable : ''}`}>
      <div className={styles.content}>
        {/* Photo opens the product too; the title is the keyboard/screen-reader route, so this is skipped. */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className={`${styles.photo} ${styles.photoButton} ${
            photoPress.pressed || p.forceState === 'pressed-photo' ? styles.pressed : ''
          }`}
          onClick={p.onOpen}
          {...photoPress.handlers}
        >
          {imageState === 'missing' ? (
            <svg className={styles.missingIcon} viewBox="0 0 24 24" width="24" height="24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
              <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="2" />
              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
        </button>

        <div className={styles.info}>
          <h3 className={styles.titleHeading}>
            <button
              type="button"
              ref={p.titleRef}
              className={`${styles.title} ${titlePress.pressed || p.forceState === 'pressed-title' ? styles.pressed : ''}`}
              onClick={p.onOpen}
              {...titlePress.handlers}
            >
              {p.title}
            </button>
          </h3>
          {secondLine}
          <p className={styles.price}>
            <span className={styles.priceValue}>{p.price}</span>
            {p.unitPrice && <span className={styles.secondary}>{p.unitPrice}</span>}
          </p>
          <p className={styles.status}>{statusLine}</p>
        </div>
      </div>

      <div className={styles.actions}>
        <Button
          variant="tertiary"
          size="sm"
          iconOnly
          ariaLabel="Delete"
          icon={<img src={trashIcon} alt="" />}
          className={styles.delete}
          onClick={p.onDelete}
        />
        <Button variant="secondary" size="sm" label="Compare" className={styles.compare} onClick={p.onCompare} />
        <Button
          variant="primary"
          size="sm"
          label="Move to cart"
          className={styles.moveToCart}
          disabled={p.unavailable}
          loading={moving}
          onClick={moveToCart}
        />
      </div>
    </article>
  )
}
