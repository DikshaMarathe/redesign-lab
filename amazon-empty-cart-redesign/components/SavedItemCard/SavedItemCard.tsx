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

  Kinds of card (set by the data passed in):
  - Social proof:  socialProof, e.g. "1K+ bought in past month", on the line under the title.
  - Price dropped: priceChange down. That line reads "Price dropped $5 since you saved it" in green.
  - Price went up: priceChange up. That line reads "Price went up $3 since you saved it" in gray.
  - Low stock:     stockLeft. "Only N left" in red replaces "In Stock".
  - Unavailable:   unavailable. "Currently unavailable" in red, the photo fades, and Move to cart is
                   disabled. Delete still works.

  States (what the card is doing):
  - Placeholder (loading): loading is passed. Gray blocks stand in for the photo, text and buttons
                   until the item data arrives.
  - Image loading: the data is here but the photo hasn't downloaded yet. The gray photo box shows,
                   then the photo fades in.
  - Missing image: there is no photo, or it failed to load. A small picture icon shows instead.
  - Default:       everything loaded; nothing is happening.
  - Pressed photo: a finger is down on the photo. The photo dims slightly.
  - Pressed title: a finger is down on the title. The title fades slightly.
  - Focus:         the title was reached with the keyboard (Tab). A blue ring appears around it.
                   (The buttons have their own focus ring, from Button.)
  - Moving:        Move to cart was tapped. The button shows a spinner until the parent's request finishes.
  Removing the card, the toast and Undo are handled by the list around it (SavedForLater.tsx).
  There is no hover state: the design is mobile only.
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
  // Placeholder state: while loading, show the gray placeholder card instead of the item.
  if (props.loading) return <SavedItemCardSkeleton />
  return <LoadedCard {...props} />
}

// Placeholder state: gray blocks the same size as the real card, so nothing jumps when the data arrives.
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

// Pressed state for one tappable area (the photo or the title).
function usePress() {
  // True while a finger is down on that area.
  const [pressed, setPressed] = useState(false)
  // The area will change its state back to default (finger lifted, slid off, or the touch was cancelled).
  const release = () => setPressed(false)
  return {
    pressed,
    handlers: {
      // Finger down: the area will change its state to pressed (right-clicks are ignored).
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
  // Photo state: loading (gray box), loaded (photo shown) or missing (picture icon).
  // Starts as loading if there is a photo, or missing if there isn't.
  const [image, setImage] = useState<'loading' | 'loaded' | 'missing'>(p.imageSrc ? 'loading' : 'missing')
  // Moving state: true while Move to cart is waiting for the parent's request.
  const [moving, setMoving] = useState(false)
  const mounted = useRef(true)
  // Pressed state for the photo and, separately, for the title.
  const photoPress = usePress()
  const titlePress = usePress()

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  // A new photo was passed in: the photo will change its state to loading (or missing if there's none).
  useEffect(() => setImage(p.imageSrc ? 'loading' : 'missing'), [p.imageSrc])

  // Move to cart tapped.
  const moveToCart = async () => {
    if (!p.onMoveToCart) return
    // The Move to cart button will change its state to loading (spinner).
    setMoving(true)
    try {
      await p.onMoveToCart()
    } finally {
      // The request finished (worked or failed): the button will change its state back to default.
      // On success the list then removes the card and shows a toast with Undo.
      if (mounted.current) setMoving(false)
    }
  }

  // The photo state to show (the States page can force "loading").
  const imageState = p.forceState === 'image-loading' ? 'loading' : image

  // The stock line: "Currently unavailable" (unavailable), "Only N left" (low stock) or "In Stock", then "· FREE Returns".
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

  // The line under the title: a price change if there is one, otherwise social proof, otherwise nothing.
  const secondLine = p.priceChange ? (
    <p className={p.priceChange.direction === 'down' ? styles.priceDropped : styles.secondary}>
      Price {p.priceChange.direction === 'down' ? 'dropped' : 'went up'} {p.priceChange.amount} since you saved it
    </p>
  ) : p.socialProof ? (
    <p className={styles.secondary}>{p.socialProof}</p>
  ) : null

  return (
    // Unavailable look (faded photo) when the item is unavailable.
    <article className={`${styles.card} ${p.unavailable ? styles.unavailable : ''}`}>
      <div className={styles.content}>
        {/* Photo opens the product too; the title is the keyboard/screen-reader route, so this is skipped. */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          // Pressed photo look (dims): while a finger is down on it, or forced for the States page.
          className={`${styles.photo} ${styles.photoButton} ${
            photoPress.pressed || p.forceState === 'pressed-photo' ? styles.pressed : ''
          }`}
          // A tap on the photo opens the product page.
          onClick={p.onOpen}
          // Finger down / up on the photo: it will change its state to pressed / back to default.
          {...photoPress.handlers}
        >
          {imageState === 'missing' ? (
            // Missing image state: a small picture icon on the gray box.
            <svg className={styles.missingIcon} viewBox="0 0 24 24" width="24" height="24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
              <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="2" />
              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
        </button>

        <div className={styles.info}>
          <h3 className={styles.titleHeading}>
            <button
              type="button"
              ref={p.titleRef}
              // Pressed title look (fades): while a finger is down on it, or forced for the States page.
              className={`${styles.title} ${titlePress.pressed || p.forceState === 'pressed-title' ? styles.pressed : ''}`}
              // A tap on the title opens the product page.
              onClick={p.onOpen}
              // Finger down / up on the title: it will change its state to pressed / back to default.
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
          // Unavailable items: Move to cart is disabled.
          disabled={p.unavailable}
          // Spinner while moving to cart.
          loading={moving}
          onClick={moveToCart}
        />
      </div>
    </article>
  )
}
