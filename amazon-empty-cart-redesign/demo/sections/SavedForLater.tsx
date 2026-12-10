/*
  "Saved for later (N)": SectionHeader + a stack of SavedItemCards, 12px apart.
  Not a Figma component — it's the screen's section. Must be inside <ToastProvider>.
  - Move to cart: button loads, card collapses away (300ms), "Moved to cart · Undo" toast, cart count +1.
  - Delete: card collapses away, "Removed · Undo" toast. No confirmation.
  - Undo: card slides back into its original place; header count goes back up.
  - Last item gone: the section collapses away after the toast ends without Undo.
*/
import { useEffect, useRef, useState } from 'react'
import { SavedItemCard } from '../../components/SavedItemCard'
import { SectionHeader } from '../../components/SectionHeader'
import { useToast } from '../../components/Toast'
import type { SavedItem } from '../savedItems'
import styles from './SavedForLater.module.css'

const COLLAPSE_MS = 300

type Phase = 'entering' | 'shown' | 'leaving'
type Entry = { item: SavedItem; phase: Phase }

type SavedForLaterProps = {
  items: SavedItem[]
  /** Demo: pretend the server call takes this long / fails. */
  moveToCart?: (item: SavedItem) => Promise<void>
  onCartCountChange?: (delta: number) => void
  onOpen?: (item: SavedItem) => void
  onCompare?: (item: SavedItem) => void
  /** Demo: force every item to "Currently unavailable". */
  allUnavailable?: boolean
  id?: string
}

export function SavedForLater({
  items,
  moveToCart,
  onCartCountChange,
  onOpen,
  onCompare,
  allUnavailable,
  id = 'saved-for-later',
}: SavedForLaterProps) {
  const toast = useToast()
  const [entries, setEntries] = useState<Entry[]>(() => items.map((item) => ({ item, phase: 'shown' })))
  const [sectionPhase, setSectionPhase] = useState<'shown' | 'leaving' | 'gone'>('shown')
  const titles = useRef(new Map<string, HTMLButtonElement | null>())
  const heading = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const entriesRef = useRef(entries)
  entriesRef.current = entries

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const visibleCount = entries.filter((e) => e.phase !== 'leaving').length

  /** Move focus off a card that is going away: next card's title, else previous, else the heading. */
  const moveFocusFrom = (itemId: string) => {
    const shown = entriesRef.current.filter((e) => e.phase !== 'leaving')
    const i = shown.findIndex((e) => e.item.id === itemId)
    const next = shown[i + 1] ?? shown[i - 1]
    const target = next ? titles.current.get(next.item.id) : heading.current
    target?.focus({ preventScroll: true })
  }

  const remove = (item: SavedItem, kind: 'moved' | 'deleted') => {
    const cardHadFocus = document.activeElement?.closest(`[data-saved-id="${item.id}"]`)
    if (cardHadFocus) moveFocusFrom(item.id)

    const index = entriesRef.current.findIndex((e) => e.item.id === item.id)
    const wasLast = entriesRef.current.filter((e) => e.phase !== 'leaving').length === 1
    setEntries((list) => list.map((e) => (e.item.id === item.id ? { ...e, phase: 'leaving' } : e)))
    later(() => setEntries((list) => list.filter((e) => !(e.item.id === item.id && e.phase === 'leaving'))), COLLAPSE_MS)
    if (kind === 'moved') onCartCountChange?.(1)

    let undone = false
    toast.show({
      type: 'undo',
      message: kind === 'moved' ? 'Moved to cart' : 'Removed',
      onUndo: () => {
        undone = true
        if (kind === 'moved') onCartCountChange?.(-1)
        setSectionPhase('shown')
        setEntries((list) => {
          const without = list.filter((e) => e.item.id !== item.id)
          const at = Math.min(index, without.length)
          return [...without.slice(0, at), { item, phase: 'entering' }, ...without.slice(at)]
        })
        // Next frame: let it expand back into place.
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            setEntries((list) => list.map((e) => (e.item.id === item.id ? { ...e, phase: 'shown' } : e))),
          ),
        )
      },
      onClose: (reason) => {
        if (reason === 'undo' || undone || !wasLast) return
        if (entriesRef.current.some((e) => e.phase !== 'leaving')) return
        // The last item is gone for good: collapse the whole section.
        setSectionPhase('leaving')
        later(() => setSectionPhase('gone'), COLLAPSE_MS)
      },
    })
  }

  if (sectionPhase === 'gone' || (items.length === 0 && entries.length === 0)) return null

  return (
    <div className={`${styles.collapse} ${styles.sectionCollapse} ${sectionPhase === 'leaving' ? styles.collapsed : ''}`}>
      <section className={styles.inner} aria-labelledby={id}>
        <div className={styles.sectionBody}>
          <div ref={heading} tabIndex={-1} className={styles.heading}>
            <SectionHeader id={id} title={`Saved for later (${visibleCount})`} />
          </div>
          <ul className={styles.list}>
            {entries.map(({ item, phase }) => (
              <li
                key={item.id}
                data-saved-id={item.id}
                className={`${styles.collapse} ${phase !== 'shown' ? styles.collapsed : ''}`}
              >
                <div className={styles.inner}>
                  <div className={styles.slot}>
                    <SavedItemCard
                      {...item}
                      unavailable={allUnavailable || item.unavailable}
                      titleRef={(el) => titles.current.set(item.id, el)}
                      onOpen={() => onOpen?.(item)}
                      onCompare={() => onCompare?.(item)}
                      onDelete={() => remove(item, 'deleted')}
                      onMoveToCart={async () => {
                        await (moveToCart ? moveToCart(item) : Promise.resolve())
                        remove(item, 'moved')
                      }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
