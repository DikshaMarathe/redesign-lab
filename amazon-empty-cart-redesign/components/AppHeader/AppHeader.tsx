/*
  AppHeader — Amazon cart redesign. Figma: AppHeader (node 10:47).
  Kept as in the original app: status bar, search field with camera + mic,
  and the Cart / Lists / Buy Again / Keep shopping for tabs (Cart is current).
  Not interactive in the demo: the design has no states for it.

  Usage:
    <AppHeader />
*/
import searchIcon from './assets/search.svg'
import cameraIcon from './assets/camera.svg'
import micIcon from './assets/mic.svg'
import styles from './AppHeader.module.css'

const tabs = ['Cart', 'Lists', 'Buy Again', 'Keep shopping for']

export function AppHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.statusBar} aria-hidden="true">
        16:01
      </div>
      <div className={styles.search}>
        <img className={styles.icon} src={searchIcon} alt="" />
        <span className={styles.placeholder}>Search or ask a question</span>
        <img className={styles.icon} src={cameraIcon} alt="" />
        <img className={styles.icon} src={micIcon} alt="" />
      </div>
      <ul className={styles.tabs}>
        {tabs.map((tab, i) => {
          const current = i === 0
          return (
            <li
              key={tab}
              className={`${styles.tab} ${current ? styles.current : ''}`}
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
