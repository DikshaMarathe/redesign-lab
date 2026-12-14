/*
  AppHeader — Amazon cart redesign. Figma: AppHeader (node 10:47).
  Kept as in the original app: status bar, search field with camera + mic,
  and the Cart / Lists / Buy Again / Keep shopping for tabs (Cart is current).
  Not interactive in the demo: the design has no states for it.

  Usage:
    <AppHeader />

  What it is: the green top bar, kept exactly as in the original Amazon app.
  States: none. Nothing in it can be tapped, typed into or focused in this demo.
  - The search field is a picture of one: "Search or ask a question" is placeholder text, not a real input.
  - Cart is always the current tab (white, bold, underlined). The current tab never changes.
  There is no hover state: the design is mobile only.
*/
import searchIcon from './assets/search.svg'
import cameraIcon from './assets/camera.svg'
import micIcon from './assets/mic.svg'
import styles from './AppHeader.module.css'

// The tabs under the search field. The first one (Cart) is the current tab.
const tabs = ['Cart', 'Lists', 'Buy Again', 'Keep shopping for']

export function AppHeader() {
  return (
    <header className={styles.header}>
      {/* Phone status bar (time). Decorative; screen readers skip it. */}
      <div className={styles.statusBar} aria-hidden="true">
        16:01
      </div>
      {/* Search field look only: icons and placeholder text. It can't be typed into. */}
      <div className={styles.search}>
        <img className={styles.icon} src={searchIcon} alt="" />
        <span className={styles.placeholder}>Search or ask a question</span>
        <img className={styles.icon} src={cameraIcon} alt="" />
        <img className={styles.icon} src={micIcon} alt="" />
      </div>
      <ul className={styles.tabs}>
        {tabs.map((tab, i) => {
          // Current tab: always the first one, Cart.
          const current = i === 0
          return (
            <li
              key={tab}
              // Current tab look: white, bold, with the underline.
              className={`${styles.tab} ${current ? styles.current : ''}`}
              // Tells screen readers which tab is the current page.
              aria-current={current ? 'page' : undefined}
            >
              <span className={styles.tabLabel}>{tab}</span>
              <span className={styles.indicator} />
            </li>
          )
        })}
      </ul>
    </header>
  )
}
