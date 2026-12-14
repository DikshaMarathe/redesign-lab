/*
  Toast — Amazon cart redesign. Figma: Toast (node 23:436).
  A short message that floats above the bottom nav to confirm what just happened.

  Wrap the screen once, then show toasts from any component:

    <ToastProvider>
      <CartScreen />
    </ToastProvider>

    const toast = useToast()
    toast.show({ type: 'confirmation', message: 'Added to cart' })
    toast.show({ type: 'undo', message: 'Moved to cart', onUndo: () => restore(item) })
    toast.show({ type: 'undo', message: 'Removed', onUndo: restore, onClose: (reason) => reason !== 'undo' && finalize() })
    toast.show({ type: 'error', message: 'Couldn’t add to cart. Try again.' })

  - Confirmation goes away after 2s; undo and error after 5s.
  - A new toast replaces the one showing; they never stack.
  - Swipe down or sideways to dismiss. Touch and hold pauses the timer; it restarts on release.
  - Screen readers hear the message without focus moving; Undo is reachable with Tab.
  - Position: set --toast-bottom on an ancestor to sit just above the bottom nav.

  <Toast> on its own is the visual only (used by the provider and the States view).

  Types (what the toast says):
  - Confirmation: a check icon and a message, e.g. "Added to cart". Goes away after 2s.
  - Undo:         a check icon, a message and an Undo button, e.g. "Moved to cart · Undo". Goes away after 5s.
  - Error:        an alert icon and a message, e.g. "Couldn’t add to cart. Try again." Goes away after 5s.

  States (what the toast is doing; the `phase` below):
  - Hidden:   no toast. Nothing is on screen.
  - Entering: toast.show() was called. The toast starts just below its spot, invisible.
  - Shown:    one frame later it slides up and fades in, and the countdown runs.
  - Paused:   a finger is held on the toast, or Undo has keyboard focus. The countdown stops.
  - Dragging: the finger moves more than 8px. The toast follows the finger and fades a little.
  - Leaving:  the countdown ended, it was swiped far enough, Undo was tapped, or a new toast replaced it.
              It slides down (or off to the side after a swipe) and fades out, then becomes hidden.
  There is no hover state: the design is mobile only.
*/
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react'
import checkIcon from './assets/check.svg'
import alertIcon from './assets/alert-circle.svg'
import styles from './Toast.module.css'

export type ToastType = 'confirmation' | 'undo' | 'error'

export type ToastOptions = {
  type: ToastType
  message: string
  /** type="undo" only. Called when Undo is tapped; the toast closes. */
  onUndo?: () => void
  /** Called once when the toast goes away, with why. */
  onClose?: (reason: ToastCloseReason) => void
}

export type ToastCloseReason = 'timeout' | 'swipe' | 'undo' | 'replaced' | 'dismissed'

/* ---------- Visual ---------- */

// The toast's look only. It has no states of its own; ToastProvider below moves it in and out.
type ToastProps = {
  type: ToastType
  message: string
  onUndo?: () => void
}

export function Toast({ type, message, onUndo }: ToastProps) {
  return (
    <div className={styles.toast}>
      {/* Error toasts show the alert icon; confirmation and undo toasts show the check. */}
      <img className={styles.icon} src={type === 'error' ? alertIcon : checkIcon} alt="" />
      <p className={styles.message}>{message}</p>
      {/* Only the undo type has an Undo button. */}
      {type === 'undo' && (
        <button type="button" className={styles.undo} onClick={onUndo}>
          Undo
        </button>
      )}
    </div>
  )
}

/* ---------- Behaviour ---------- */

// How long each type stays shown before it starts leaving on its own.
const DURATION: Record<ToastType, number> = { confirmation: 2000, undo: 5000, error: 5000 }
// How long the leaving animation takes before the toast is removed (hidden).
const EXIT_MS = 200
const DRAG_START = 8 // px before a touch counts as a swipe (so taps on Undo still work)
const DISMISS_X = 80 // px sideways to dismiss
const DISMISS_Y = 40 // px down to dismiss

type Current = ToastOptions & { id: number }
// The toast's animation state: entering (just added, still off-screen), shown, or leaving.
type Phase = 'enter' | 'shown' | 'exit'

type ToastApi = {
  show: (options: ToastOptions) => void
  dismiss: () => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const api = useContext(ToastContext)
  if (!api) throw new Error('useToast must be used inside <ToastProvider>')
  return api
}

// What screen readers hear when a toast appears.
function announcement({ type, message }: ToastOptions) {
  return type === 'undo' ? `${message}. Undo available` : message
}

export function ToastProvider({ children }: { children: ReactNode }) {
  // The toast on screen, or null when hidden.
  const [current, setCurrent] = useState<Current | null>(null)
  // Its animation state: entering, shown or leaving.
  const [phase, setPhase] = useState<Phase>('enter')
  // The text screen readers hear.
  const [announce, setAnnounce] = useState('')
  // Dragging state: how far the finger has moved the toast, or null when not dragging.
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  // Where the toast flies to when it leaves after a swipe (null = the normal slide down).
  const [exitTo, setExitTo] = useState<{ x: number; y: number } | null>(null)

  const nextId = useRef(1)
  // The countdown until the toast leaves on its own.
  const timer = useRef<number | undefined>(undefined)
  // The wait while the leaving animation plays.
  const exitTimer = useRef<number | undefined>(undefined)
  // Paused state: true while a finger is held on the toast.
  const held = useRef(false)
  // Paused state: true while Undo has keyboard focus.
  const focused = useRef(false)
  // Where the finger went down, and whether the touch has become a drag.
  const start = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null)

  const clearTimers = () => {
    window.clearTimeout(timer.current)
    window.clearTimeout(exitTimer.current)
  }

  const currentRef = useRef<Current | null>(null)
  // Tells the code that showed the toast that it has gone, and why (timeout, swipe, undo, replaced, dismissed).
  const closeCurrent = (reason: ToastCloseReason) => {
    const c = currentRef.current
    currentRef.current = null
    c?.onClose?.(reason)
  }

  // Makes the toast leave.
  const dismiss = useCallback((to?: { x: number; y: number }, reason: ToastCloseReason = 'dismissed') => {
    closeCurrent(reason)
    // Stop the countdown.
    window.clearTimeout(timer.current)
    // After a swipe, it keeps flying in the swipe's direction; otherwise it slides down.
    setExitTo(to ?? null)
    // The toast will change its state to leaving (slides away and fades out).
    setPhase('exit')
    window.clearTimeout(exitTimer.current)
    exitTimer.current = window.setTimeout(() => {
      // Once the animation ends, the toast will change its state to hidden.
      setCurrent(null)
      setDrag(null)
      setExitTo(null)
    }, EXIT_MS)
  }, [])

  // Starts (or restarts) the countdown. When it ends, the toast will change its state to leaving.
  const startTimer = useCallback(
    (type: ToastType) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => dismiss(undefined, 'timeout'), DURATION[type])
    },
    [dismiss],
  )

  // Shows a new toast. Any toast already showing is replaced, never stacked.
  const show = useCallback(
    (options: ToastOptions) => {
      clearTimers()
      // The old toast (if any) is told it was replaced.
      closeCurrent('replaced')
      held.current = false
      start.current = null
      setDrag(null)
      setExitTo(null)
      const next = { ...options, id: nextId.current++ }
      currentRef.current = next
      setCurrent(next)
      // The toast will change its state to entering (just below its spot, invisible).
      setPhase('enter')
      // Clear first so the same message is announced again if repeated.
      setAnnounce('')
      window.setTimeout(() => setAnnounce(announcement(options)), 50)
      // The countdown starts: 2s for confirmation, 5s for undo and error.
      startTimer(options.type)
    },
    [startTimer],
  )

  // Enter → shown on the next frame, so the CSS transition runs.
  useEffect(() => {
    if (!current || phase !== 'enter') return
    // The toast will change its state to shown (slides up and fades in).
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setPhase('shown')))
    return () => cancelAnimationFrame(raf)
  }, [current, phase])

  useEffect(() => () => clearTimers(), [])

  /* Touch and hold pauses; release restarts. Keyboard focus on Undo also pauses, so it can be reached. */
  // The toast will change its state to paused: the countdown stops.
  const pause = () => window.clearTimeout(timer.current)
  // The toast leaves the paused state: the countdown starts again from the beginning,
  // unless a finger is still held on it or Undo still has keyboard focus.
  const resume = () => {
    if (current && phase !== 'exit' && !held.current && !focused.current) startTimer(current.type)
  }

  // Finger down on the toast.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!current || phase === 'exit') return
    // The toast will change its state to paused (held).
    held.current = true
    pause()
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, dragging: false }
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current
    if (!s || s.id !== e.pointerId) return
    const x = e.clientX - s.x
    const y = Math.max(0, e.clientY - s.y) // down only
    if (!s.dragging) {
      // Small movements don't count, so a tap on Undo still works.
      if (Math.abs(x) < DRAG_START && y < DRAG_START) return
      // The toast will change its state to dragging.
      s.dragging = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    // While dragging, the toast follows the finger (sideways, or down only).
    setDrag({ x, y })
  }

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current
    if (!s || s.id !== e.pointerId) return
    start.current = null
    // No longer held.
    held.current = false
    if (s.dragging && drag) {
      // Swiped more than 80px sideways: the toast will change its state to leaving, off to that side.
      if (Math.abs(drag.x) > DISMISS_X) return dismiss({ x: Math.sign(drag.x) * 400, y: drag.y }, 'swipe')
      // Swiped more than 40px down: the toast will change its state to leaving, downwards.
      if (drag.y > DISMISS_Y) return dismiss({ x: drag.x, y: 200 }, 'swipe')
    }
    // Not far enough: the toast will change its state back to shown (snaps back) and the countdown restarts.
    setDrag(null)
    resume()
  }

  const api = useMemo<ToastApi>(() => ({ show, dismiss: () => dismiss() }), [show, dismiss])

  // Position while dragging or flying off after a swipe. Other states are styled by the CSS classes.
  let style: CSSProperties | undefined
  if (drag && phase !== 'exit') {
    const distance = Math.max(Math.abs(drag.x) / DISMISS_X, drag.y / DISMISS_Y)
    style = {
      transform: `translate(${drag.x}px, ${drag.y}px)`,
      opacity: Math.max(0.3, 1 - distance * 0.5),
      transition: 'none',
    }
  } else if (exitTo) {
    style = { transform: `translate(${exitTo.x}px, ${exitTo.y}px)` }
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.viewport}>
        {current && (
          <div
            key={current.id}
            // Adds the look for the current state: .enter, .shown or .exit.
            className={`${styles.motion} ${styles[phase]}`}
            style={style}
            // Finger down: the toast will change its state to paused.
            onPointerDown={onPointerDown}
            // Finger moves: the toast may change its state to dragging.
            onPointerMove={onPointerMove}
            // Finger lifted or touch cancelled: the toast leaves (if swiped far enough) or goes back to shown.
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerLeave={(e) => {
              if (!start.current?.dragging) onPointerEnd(e)
            }}
            // Undo gets keyboard focus: the toast will change its state to paused, so it can be reached.
            onFocus={() => {
              focused.current = true
              pause()
            }}
            // Focus moves away: the countdown starts again.
            onBlur={() => {
              focused.current = false
              resume()
            }}
          >
            <Toast
              type={current.type}
              message={current.message}
              // Undo tapped: the toast will change its state to leaving, then the undo action runs.
              onUndo={() => {
                const undo = current.onUndo
                dismiss(undefined, 'undo')
                undo?.()
              }}
            />
          </div>
        )}
      </div>
      {/* Hidden text that screen readers read out when a toast appears, without moving focus. */}
      <div className={styles.srOnly} role="status" aria-live="polite">
        {announce}
      </div>
    </ToastContext.Provider>
  )
}
