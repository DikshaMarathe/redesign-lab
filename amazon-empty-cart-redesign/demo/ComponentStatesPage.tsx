/*
  "Component states" page for the Amazon cart redesign (/amazon-empty-cart-redesign/components).
  One component at a time: pick it from the list on the left (tabs at the top on narrow screens).
  States are shown at real mobile size, in a grid, on the full page width (no phone frame).
  The selected component is in the address (?component=ProductCard), so a link opens it directly.
*/
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ToastProvider } from '../components/Toast'
import { RENDERS_NOTHING, componentStates, type CellWidth, type StateCell } from './componentStates'
import '../tokens.css'
import styles from './ComponentStatesPage.module.css'

const SCREEN_PATH = '/amazon-empty-cart-redesign'

const widthClass: Record<CellWidth, string> = {
  content: '',
  column: styles.columnWidth,
  phone: styles.phoneWidth,
}

/** Splits a group's cells into lines: consecutive cells with the same `row` share a line. */
function rowsOf(cells: StateCell[]): StateCell[][] {
  const rows: StateCell[][] = []
  cells.forEach((cell, i) => {
    if (i === 0 || cell.row !== cells[i - 1].row) rows.push([cell])
    else rows[rows.length - 1].push(cell)
  })
  return rows
}

export default function ComponentStatesPage() {
  const [params] = useSearchParams()
  const selected = componentStates.find((c) => c.name === params.get('component')) ?? componentStates[0]
  const currentTab = useRef<HTMLAnchorElement>(null)

  // Narrow screens: keep the selected tab visible in the scrolling tab row.
  useEffect(() => {
    currentTab.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [selected.name])

  return (
    <div data-app="amazon" className={styles.page}>
      <ToastProvider>
        <header className={styles.header}>
          <Link to={SCREEN_PATH} className={styles.back}>
            ← Back to redesign
          </Link>
          <h1 className={styles.title}>Component states</h1>
          <p className={styles.disclaimer}>Unofficial redesign concept. Not affiliated with Amazon.</p>
        </header>

        <div className={styles.layout}>
          <nav className={styles.nav} aria-label="Components">
            <ul className={styles.navList}>
              {componentStates.map(({ name }) => (
                <li key={name}>
                  <Link
                    ref={name === selected.name ? currentTab : undefined}
                    to={{ search: `?component=${name}` }}
                    replace
                    className={styles.navItem}
                    aria-current={name === selected.name ? 'page' : undefined}
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* key: switching components starts fresh (no half-finished Add to cart carried over). */}
          <main key={selected.name} className={styles.main}>
            <h2 className={styles.name}>{selected.name}</h2>
            <p className={styles.description}>{selected.description}</p>
            <a className={styles.code} href={selected.codeUrl} target="_blank" rel="noreferrer">
              View code on GitHub <span aria-hidden="true">↗</span>
              <span className={styles.srOnly}> (opens in a new tab)</span>
            </a>

            {selected.groups.map((group, i) => (
              <section key={group.title} className={styles.group} aria-labelledby={`group-${i}`}>
                <h3 id={`group-${i}`} className={styles.groupTitle}>
                  {group.title}
                </h3>
                {rowsOf(group.cells).map((row, r) => (
                  <div key={r} className={styles.grid}>
                    {row.map(({ label, render }) => {
                      const content = render()
                      return (
                        <figure key={label} className={`${styles.cell} ${widthClass[selected.width]}`}>
                          {content === RENDERS_NOTHING ? (
                            <div className={styles.nothing}>Renders nothing</div>
                          ) : (
                            <div className={styles.specimen}>{content}</div>
                          )}
                          <figcaption className={styles.label}>{label}</figcaption>
                        </figure>
                      )
                    })}
                  </div>
                ))}
              </section>
            ))}
          </main>
        </div>
      </ToastProvider>
    </div>
  )
}
