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
  const loading = variant === 'primary' && !!props.loading
  const success = variant === 'primary' && !!props.success && !loading

  const [pressed, setPressed] = useState(false)
  const inert = disabled || loading

  const press = (e: PointerEvent<HTMLButtonElement>) => {
    console.log("On pointer down called");
    if (inert || (e.pointerType === 'mouse' && e.button !== 0)) return
    setPressed(true)
  }
  const release = () => setPressed(false)

  const className = [
    styles.button,
    styles[variant],
    styles[size],
    iconOnly && styles.iconOnly,
    (pressed || forceState === 'pressed') && styles.pressed,
    forceState === 'focus' && styles.focus,
    disabled && styles.disabled,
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
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onClick={() => {
        if (!inert) onClick?.()
      }}
    >
      {success ? (
        <>
          <img className={styles.icon} src={checkIcon} alt="" />
          <span className={styles.label}>Added</span>
        </>
      ) : (
        <>
          {icon && (
            <span className={styles.icon} aria-hidden="true">
              {icon}
            </span>
          )}
          {!iconOnly && <span className={styles.label}>{label}</span>}
        </>
      )}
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
