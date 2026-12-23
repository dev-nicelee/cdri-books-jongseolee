import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useBookAccordionSession } from './book-accordion-session'
import { SearchScrollRestorer } from './search-scroll-restorer'
import {
  beginSearchScrollRestore,
  readScrollYToRemember,
  readSearchSessionHref,
  rememberSearchSession,
  resetSearchSession,
  scrollWindowTo,
} from './search-session'
import styles from './app-layout.module.css'

export function AppLayout() {
  const location = useLocation()
  const onSearch = location.pathname === '/'
  const searchHref = onSearch
    ? `${location.pathname}${location.search}`
    : readSearchSessionHref()
  const accordion = useBookAccordionSession(onSearch, location.search)

  return (
    <div className={styles.layout}>
      <a className={styles.skip} href="#main-content">
        본문으로 건너뛰기
      </a>
      <header className={styles.header}>
        <Link
          to="/"
          className={styles.logo}
          onClick={() => {
            resetSearchSession()
            accordion.resetSearchExpandedBooks()
            scrollWindowTo(0)
          }}
        >
          CERTICOS BOOKS
        </Link>
        <nav className={styles.nav} aria-label="주요 메뉴">
          <NavLink
            to={searchHref}
            end
            className={({ isActive }) =>
              isActive
                ? `${styles.link} ${styles.linkSearch} ${styles.linkActive}`
                : `${styles.link} ${styles.linkSearch}`
            }
            onClick={() => {
              if (!onSearch) {
                beginSearchScrollRestore()
              }
            }}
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
            onClick={() => {
              if (onSearch) {
                rememberSearchSession(
                  `${location.pathname}${location.search}`,
                  readScrollYToRemember(),
                )
              }
              scrollWindowTo(0)
            }}
          >
            내가 찜한 책
          </NavLink>
        </nav>
      </header>
      <main id="main-content" className={styles.main} tabIndex={-1}>
        {onSearch ? <SearchScrollRestorer /> : null}
        <Outlet context={accordion} />
      </main>
    </div>
  )
}
