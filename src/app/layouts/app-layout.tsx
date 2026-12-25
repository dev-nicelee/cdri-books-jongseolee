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
  "relative w-max text-body1 text-title max-tablet:before:absolute max-tablet:before:-inset-y-3 max-tablet:before:inset-x-0"

const navLinkActiveClass =
  "after:absolute after:right-0 after:bottom-[-8px] after:left-0 after:h-[2px] after:bg-primary after:content-[''] max-tablet:after:bottom-[-6px]"

export function AppLayout() {
  const location = useLocation()
  const onSearch = location.pathname === '/'
  const searchHref = onSearch
    ? `${location.pathname}${location.search}`
    : readSearchSessionHref()
  const accordion = useBookAccordionSession(onSearch, location.search)

  return (
    <div className="relative flex h-[100vh] flex-col overflow-hidden bg-white max-tablet:h-dvh max-tablet:antialiased">
      <a
        className="absolute top-[-48px] left-4 z-[4] rounded-4 bg-white px-3 py-2 text-title focus:top-2"
        href="#main-content"
      >
        본문으로 건너뛰기
      </a>
      <header className="sticky top-0 z-[3] h-header w-full flex-none overflow-y-hidden bg-white [scrollbar-gutter:stable] max-tablet:h-auto max-tablet:min-h-header max-tablet:overflow-hidden max-tablet:border-b max-tablet:border-light-gray">
        <div className="relative box-border h-full w-full max-tablet:flex max-tablet:h-auto max-tablet:min-h-header max-tablet:flex-col max-tablet:items-start max-tablet:gap-5 max-tablet:p-4">
          <Link
            to="/"
            className="absolute top-1/2 left-[max(24px,min(8.33%,calc(50%-348px)))] -translate-y-1/2 text-title1 text-title max-tablet:static max-tablet:translate-none"
            onClick={() => {
              resetSearchSession()
              accordion.resetSearchExpandedBooks()
              scrollPageTo(0)
            }}
          >
            CERTICOS BOOKS
          </Link>
          <nav
            className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[56px] max-tablet:static max-tablet:h-auto max-tablet:translate-none max-tablet:gap-6"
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
        className="min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto has-[dialog:modal]:overflow-y-hidden px-0 pt-[80px] pb-[48px] [scrollbar-gutter:stable] max-wide:px-6 max-tablet:px-4 max-tablet:py-6"
        tabIndex={-1}
      >
        {onSearch ? <SearchScrollRestorer /> : null}
        <div className="mx-auto box-border w-full max-w-content">
          <Outlet context={accordion} />
        </div>
      </main>
    </div>
  )
}
