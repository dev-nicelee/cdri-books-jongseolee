import { Link, NavLink, Outlet } from 'react-router-dom'
import styles from './app-layout.module.css'

export function AppLayout() {
  return (
    <div className={styles.layout}>
      <a className={styles.skip} href="#main-content">
        본문으로 건너뛰기
      </a>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          CERTICOS BOOKS
        </Link>
        <nav className={styles.nav} aria-label="주요 메뉴">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive
                ? `${styles.link} ${styles.linkSearch} ${styles.linkActive}`
                : `${styles.link} ${styles.linkSearch}`
            }
          >
            도서 검색
          </NavLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              isActive
                ? `${styles.link} ${styles.linkFavorites} ${styles.linkActive}`
                : `${styles.link} ${styles.linkFavorites}`
            }
          >
            내가 찜한 책
          </NavLink>
        </nav>
      </header>
      <main id="main-content" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
