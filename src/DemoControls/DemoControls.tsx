/*
  Small shell-styled controls for demo pages (they go in PhoneFrame's `controls`).

  Usage:
    <DemoSwitch label="View" value={view} options={[['screen', 'Screen'], ['states', 'States']]} onChange={setView} />
    <DemoToggle label="Simulate error" checked={fail} onChange={setFail} />
    <DemoButton label="Reset" onClick={reset} />
    <DemoLink label="All components" to="components" />
*/
import { Link } from 'react-router-dom'
import styles from './DemoControls.module.css'

type DemoSwitchProps<T extends string> = {
  label: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}

export function DemoSwitch<T extends string>({ label, value, options, onChange }: DemoSwitchProps<T>) {
  return (
    <div className={styles.switch} role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          className={styles.option}
          aria-pressed={v === value}
          onClick={() => onChange(v)}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

type DemoToggleProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function DemoToggle({ label, checked, onChange }: DemoToggleProps) {
  return (
    <label className={styles.toggle}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

type DemoButtonProps = {
  label: string
  onClick: () => void
}

export function DemoButton({ label, onClick }: DemoButtonProps) {
  return (
    <button type="button" className={styles.option} onClick={onClick}>
      {label}
    </button>
  )
}

type DemoLinkProps = {
  label: string
  to: string
}

/** Looks like DemoButton but goes to another page. */
export function DemoLink({ label, to }: DemoLinkProps) {
  return (
    <Link className={`${styles.option} ${styles.link}`} to={to}>
      {label}
    </Link>
  )
}
