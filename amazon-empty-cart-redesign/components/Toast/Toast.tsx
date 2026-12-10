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

type ToastProps = {
  type: ToastType
  message: string
  onUndo?: () => void
}

export function Toast({ type, message, onUndo }: ToastProps) {
  return (
    <div className={styles.toast}>
      <img className={styles.icon} src={type === 'error' ? alertIcon : checkIcon} alt="" />
      <p className={styles.message}>{message}</p>
      {type === 'undo' && (
        <button type="button" className={styles.undo} onClick={onUndo}>
          Undo
        </button>
      )}
    </div>
  )
}

/* ---------- Behaviour ---------- */

const DURATION: Record<ToastType, number> = { confirmation: 2000, undo: 5000, error: 5000 }
const EXIT_MS = 200
const DRAG_START = 8 // px before a touch counts as a swipe (so taps on Undo still work)
const DISMISS_X = 80 // px sideways to dismiss
const DISMISS_Y = 40 // px down to dismiss

type Current = ToastOptions & { id: number }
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

function announcement({ type, message }: ToastOptions) {
  return type === 'undo' ? `${message}. Undo available` : message
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Current | null>(null)
  const [phase, setPhase] = useState<Phase>('enter')
  const [announce, setAnnounce] = useState('')
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [exitTo, setExitTo] = useState<{ x: number; y: number } | null>(null)

  const nextId = useRef(1)
  const timer = useRef<number | undefined>(undefined)
  const exitTimer = useRef<number | undefined>(undefined)
  const held = useRef(false)
  const focused = useRef(false)
  const start = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null)

  const clearTimers = () => {
    window.clearTimeout(timer.current)
    window.clearTimeout(exitTimer.current)
  }

  const currentRef = useRef<Current | null>(null)
  const closeCurrent = (reason: ToastCloseReason) => {
    const c = currentRef.current
    currentRef.current = null
    c?.onClose?.(reason)
  }

  const dismiss = useCallback((to?: { x: number; y: number }, reason: ToastCloseReason = 'dismissed') => {
    closeCurrent(reason)
    window.clearTimeout(timer.current)
    setExitTo(to ?? null)
    setPhase('exit')
    window.clearTimeout(exitTimer.current)
    exitTimer.current = window.setTimeout(() => {
      setCurrent(null)
      setDrag(null)
      setExitTo(null)
    }, EXIT_MS)
  }, [])

  const startTimer = useCallback(
    (type: ToastType) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => dismiss(undefined, 'timeout'), DURATION[type])
    },
    [dismiss],
  )

  const show = useCallback(
    (options: ToastOptions) => {
      clearTimers()
      closeCurrent('replaced')
      held.current = false
      start.current = null
      setDrag(null)
      setExitTo(null)
      const next = { ...options, id: nextId.current++ }
      currentRef.current = next
      setCurrent(next)
      setPhase('enter')
      // Clear first so the same message is announced again if repeated.
      setAnnounce('')
      window.setTimeout(() => setAnnounce(announcement(options)), 50)
      startTimer(options.type)
    },
    [startTimer],
  )

  // Enter → shown on the next frame, so the CSS transition runs.
  useEffect(() => {
    if (!current || phase !== 'enter') return
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setPhase('shown')))
    return () => cancelAnimationFrame(raf)
  }, [current, phase])

  useEffect(() => () => clearTimers(), [])

  /* Touch and hold pauses; release restarts. Keyboard focus on Undo also pauses, so it can be reached. */
  const pause = () => window.clearTimeout(timer.current)
  const resume = () => {
    if (current && phase !== 'exit' && !held.current && !focused.current) startTimer(current.type)
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!current || phase === 'exit') return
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
      if (Math.abs(x) < DRAG_START && y < DRAG_START) return
      s.dragging = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    setDrag({ x, y })
  }

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current
    if (!s || s.id !== e.pointerId) return
    start.current = null
    held.current = false
    if (s.dragging && drag) {
      if (Math.abs(drag.x) > DISMISS_X) return dismiss({ x: Math.sign(drag.x) * 400, y: drag.y }, 'swipe')
      if (drag.y > DISMISS_Y) return dismiss({ x: drag.x, y: 200 }, 'swipe')
    }
    setDrag(null)
    resume()
  }

  const api = useMemo<ToastApi>(() => ({ show, dismiss: () => dismiss() }), [show, dismiss])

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
            className={`${styles.motion} ${styles[phase]}`}
            style={style}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerLeave={(e) => {
              if (!start.current?.dragging) onPointerEnd(e)
            }}
            onFocus={() => {
              focused.current = true
              pause()
            }}
            onBlur={() => {
              focused.current = false
              resume()
            }}
          >
            <Toast
              type={current.type}
              message={current.message}
              onUndo={() => {
                const undo = current.onUndo
                dismiss(undefined, 'undo')
                undo?.()
              }}
            />
          </div>
        )}
      </div>
      <div className={styles.srOnly} role="status" aria-live="polite">
        {announce}
      </div>
    </ToastContext.Provider>
  )
}
