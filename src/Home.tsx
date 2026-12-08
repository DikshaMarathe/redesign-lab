import { Link } from 'react-router-dom'
import { redesigns } from './redesigns'
import styles from './Home.module.css'

export default function Home() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>UX Improvements</h1>
      <p className={styles.intro}>
        Unofficial redesign concepts of popular apps. Not affiliated with any of the companies shown.
      </p>
      <ul className={styles.list}>
        {redesigns.map(({ app, screen, path }) => (
          <li key={path}>
            <Link className={styles.link} to={path}>
              <span className={styles.app}>{app}</span>
              <span className={styles.screen}>{screen}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
