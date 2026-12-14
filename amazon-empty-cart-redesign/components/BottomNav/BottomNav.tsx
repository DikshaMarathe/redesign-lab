/*
  BottomNav — Amazon cart redesign. Figma: BottomNav (node 10:78).
  Kept as in the original app: Home, You, Cart (current), Browse, Alexa.
  The cart badge is hidden while the cart is empty, so there is none here.
  Not interactive in the demo: the design has no states for it.
  The screen positions it (fixed to the bottom); the component itself is not fixed.

  Usage:
    <BottomNav />

  What it is: the tab bar at the bottom of the screen, kept exactly as in the original Amazon app.
  States: none. Nothing in it can be tapped or focused in this demo.
  Cart is always the current item. The current item never changes.
  There is no hover state: the design is mobile only.
*/
import homeIcon from './assets/home.svg'
import userIcon from './assets/user.svg'
import cartIcon from './assets/cart.svg'
import menuIcon from './assets/menu.svg'
import alexaIcon from './assets/alexa.svg'
import styles from './BottomNav.module.css'

const items = [
  { label: 'Home', icon: homeIcon },
  { label: 'You', icon: userIcon },
  { label: 'Cart', icon: cartIcon, current: true }, // Cart is the current item.
  { label: 'Browse', icon: menuIcon },
  { label: 'Alexa', icon: alexaIcon },
]

export function BottomNav() {
  return (
    <div className={styles.nav}>
      <ul className={styles.list}>
        {items.map(({ label, icon, current }) => (
          // aria-current tells screen readers which item is the current page.
          <li key={label} className={styles.item} aria-current={current ? 'page' : undefined}>
            <img className={styles.icon} src={icon} alt="" />
            <span className={styles.label}>{label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
