/*
  Button — Amazon cart redesign. Figma: Button (node 12:749).

  Usage:
    <Button variant="primary" size="md" label="Add to cart" onClick={add} />
    <Button variant="primary" label="Add to cart" loading={isAdding} success={justAdded} onClick={add} />
    <Button variant="tertiary" size="sm" label="Delete" icon={<TrashIcon />} onClick={remove} />
    <Button variant="secondary" iconOnly icon={<CloseIcon />} ariaLabel="Close" onClick={close} />

  - primary (yellow) is the single main action in an area; secondary supports it; tertiary is for low-priority actions.
  - loading and success apply to primary only. The parent controls them: show success for 1s, then clear it.
  - disabled and loading ignore taps.

  States (what each one is, and what switches it on):
  - Default:  the resting button. Nothing is happening.
  - Pressed:  a finger (or mouse button) is down on the button. The button shrinks slightly
              and darkens. Switched on by the button itself on pointer down; off on lift or slide-away.
  - Focus:    the button was reached with the keyboard (Tab). A blue ring appears around it.
              Handled by the browser (:focus-visible in the CSS); never shown for taps.
  - Disabled: the parent passes disabled. The button fades to 40% and ignores taps.
  - Loading:  the parent passes loading (primary only), e.g. while Add to cart talks to the server.
              A spinner replaces the label and taps are ignored.
  - Success:  the parent passes success (primary only) after the action worked. Shows "✓ Added".
              The parent turns it off again after 1s.
  There is no hover state: the design is mobile only.
*/
import { useState, type PointerEvent, type ReactNode } from 'react'
import checkIcon from './assets/check.svg'
import spinnerMd from './assets/spinner-md.svg'
import spinnerSm from './assets/spinner-sm.svg'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary'
export type ButtonSize = 'md' | 'sm'

type BaseProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  disabled?: boolean
  /** Primary only. Spinner replaces the label; width is kept; taps are ignored. */
  loading?: boolean
  /** Primary only. Shows "✓ Added". */
  success?: boolean
  onClick?: () => void
  /** Demo only: render a state statically (for the States view). */
  forceState?: 'pressed' | 'focus'
  /** Size/spacing tweaks from a parent component, e.g. a Figma instance override. */
  className?: string
}

type LabelProps = BaseProps & { label: string; iconOnly?: false; ariaLabel?: string }
type IconOnlyProps = BaseProps & { iconOnly: true; ariaLabel: string; icon: ReactNode; label?: never }

export type ButtonProps = LabelProps | IconOnlyProps

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    icon,
    disabled = false,
    onClick,
    forceState,
    ariaLabel,
    iconOnly = false,
    className: extraClass,
  } = props
  const label = props.label
  // Loading state: only a primary button can be loading.
  const loading = variant === 'primary' && !!props.loading
  // Success state ("✓ Added"): primary only, and never at the same time as loading.
  const success = variant === 'primary' && !!props.success && !loading

  // Pressed state: true while a finger is down on the button. Starts as not pressed.
  const [pressed, setPressed] = useState(false)
  // While disabled or loading, the button ignores presses and taps.
  const inert = disabled || loading

  // Runs when a finger (or the main mouse button) goes down on the button.
  const press = (e: PointerEvent<HTMLButtonElement>) => {
    // Disabled or loading buttons, and right-clicks, don't show the pressed look.
    if (inert || (e.pointerType === 'mouse' && e.button !== 0)) return
    // The button will change its state to pressed (shrinks and darkens).
    setPressed(true)
  }
  // The button will change its state back to default (finger lifted, slid off, or the touch was cancelled).
  const release = () => setPressed(false)

  // Each line adds the look for one state when that state is on.
  const className = [
    styles.button,
    styles[variant],
    styles[size],
    iconOnly && styles.iconOnly,
    // Pressed look: while a finger is down, or forced for the States page.
    (pressed || forceState === 'pressed') && styles.pressed,
    // Focus ring forced for the States page (real keyboard focus is handled in the CSS).
    forceState === 'focus' && styles.focus,
    // Disabled look: faded to 40%.
    disabled && styles.disabled,
    // Loading look: label hidden, spinner shown.
    loading && styles.loading,
    extraClass,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={className}
      aria-label={iconOnly ? ariaLabel : undefined}
      // Tells screen readers the button is disabled (it stays focusable so they can still find it).
      aria-disabled={disabled || undefined}
      // Tells screen readers the button is busy while loading.
      aria-busy={loading || undefined}
      // Finger down: the button will change its state to pressed.
      onPointerDown={press}
      // Finger lifted, slid off the button, or touch cancelled: the button will change its state back to default.
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      // A completed tap runs the action, except while disabled or loading.
      // The parent then decides the next state (e.g. sets loading, then success).
      onClick={() => {
        if (!inert) onClick?.()
      }}
    >
      {success ? (
        // Success state: "✓ Added" replaces the label.
        <>
          <img className={styles.icon} src={checkIcon} alt="" />
          <span className={styles.label}>Added</span>
        </>
      ) : (
        // Default, pressed, disabled and loading: the normal icon and label.
        // (While loading they stay, invisible, so the button keeps its width.)
        <>
          {icon && (
            <span className={styles.icon} aria-hidden="true">
              {icon}
            </span>
          )}
          {!iconOnly && <span className={styles.label}>{label}</span>}
        </>
      )}
      {/* Loading state: the spinner sits on top of the hidden label. */}
      {loading && (
        <img
          className={`${styles.spinner} ${size === 'sm' ? styles.spinnerSm : styles.spinnerMd}`}
          src={size === 'sm' ? spinnerSm : spinnerMd}
          alt=""
        />
      )}
    </button>
  )
}
