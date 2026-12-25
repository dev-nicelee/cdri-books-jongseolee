import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useBookAccordionSession } from './book-accordion-session'
import { SearchScrollRestorer } from './search-scroll-restorer'
import {
  beginSearchScrollRestore,
  readScrollYToRemember,
  readSearchSessionHref,
  rememberSearchSession,
  resetSearchSession,
  scrollPageTo,
} from './search-session'

const navLinkClass =
  "relative w-max text-[length:var(--font-body1-size)] font-[number:var(--font-body1-weight)] leading-[var(--font-body1-line)] text-title max-[768px]:before:absolute max-[768px]:before:-inset-y-3 max-[768px]:before:inset-x-0"

const navLinkActiveClass =
  "after:absolute after:right-0 after:bottom-[-8px] after:left-0 after:h-[2px] after:bg-primary after:content-[''] max-[768px]:after:bottom-[-6px]"

export function AppLayout() {
  const location = useLocation()
  const onSearch = location.pathname === '/'
  const searchHref = onSearch
    ? `${location.pathname}${location.search}`
    : readSearchSessionHref()
  const accordion = useBookAccordionSession(onSearch, location.search)

  return (
    <div className="relative flex h-[100vh] flex-col overflow-hidden bg-white max-[768px]:h-dvh max-[768px]:antialiased">
      <a
        className="absolute top-[-48px] left-[var(--space-16)] z-[4] rounded-4 bg-white px-[var(--space-12)] py-[var(--space-8)] text-title focus:top-[var(--space-8)]"
        href="#main-content"
      >
        본문으로 건너뛰기
      </a>
      <header className="sticky top-0 z-[3] h-[var(--header-height)] w-full flex-none overflow-y-hidden bg-white [scrollbar-gutter:stable] max-[768px]:h-auto max-[768px]:min-h-[var(--header-height)] max-[768px]:overflow-hidden max-[768px]:border-b max-[768px]:border-light-gray">
        <div className="relative box-border h-full w-full max-[768px]:flex max-[768px]:h-auto max-[768px]:min-h-[var(--header-height)] max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-5 max-[768px]:p-4">
          <Link
            to="/"
            className="absolute top-1/2 left-[max(24px,min(8.33%,calc(50%-348px)))] -translate-y-1/2 text-[length:var(--font-title1-size)] font-[number:var(--font-title1-weight)] leading-[var(--font-title1-line)] text-title max-[768px]:static max-[768px]:translate-none"
            onClick={() => {
              resetSearchSession()
              accordion.resetSearchExpandedBooks()
              scrollPageTo(0)
            }}
          >
            CERTICOS BOOKS
          </Link>
          <nav
            className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[56px] max-[768px]:static max-[768px]:h-auto max-[768px]:translate-none max-[768px]:gap-6"
            aria-label="주요 메뉴"
          >
            <NavLink
              to={searchHref}
              end
              className={({ isActive }) =>
                isActive ? `${navLinkClass} ${navLinkActiveClass}` : navLinkClass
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
                isActive ? `${navLinkClass} ${navLinkActiveClass}` : navLinkClass
              }
              onClick={() => {
                if (onSearch) {
                  rememberSearchSession(
                    `${location.pathname}${location.search}`,
                    readScrollYToRemember(),
                  )
                }
                scrollPageTo(0)
              }}
            >
              내가 찜한 책
            </NavLink>
          </nav>
        </div>
      </header>
      <main
        id="main-content"
        className="min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto has-[dialog:modal]:overflow-y-hidden px-0 pt-[80px] pb-[48px] [scrollbar-gutter:stable] max-[960px]:px-[var(--space-24)] max-[768px]:px-[var(--space-16)] max-[768px]:py-[var(--space-24)]"
        tabIndex={-1}
      >
        {onSearch ? <SearchScrollRestorer /> : null}
        <div className="mx-auto box-border w-[min(100%,var(--content-max-width))]">
          <Outlet context={accordion} />
        </div>
      </main>
    </div>
  )
}
