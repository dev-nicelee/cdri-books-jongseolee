import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useBookAccordionSession } from './book-accordion-session'
import { useSearchSession } from './search-session'

const navLinkClass =
  'relative w-max text-body1 text-title max-tablet:before:absolute max-tablet:before:-inset-y-3 max-tablet:before:inset-x-0 after:absolute after:inset-x-0 after:-bottom-2 after:h-0.5 aria-[current=page]:after:bg-primary max-tablet:after:-bottom-1.5'

export function AppLayout() {
  const location = useLocation()
  const onSearch = location.pathname === '/'
  const href = `${location.pathname}${location.search}`
  const session = useSearchSession(href)
  const searchHref = onSearch ? href : session.savedHref
  const accordion = useBookAccordionSession(onSearch, location.search)

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-white antialiased max-tablet:h-dvh">
      <a
        className="absolute -top-12 left-4 z-4 rounded-4 bg-white px-3 py-2 text-title focus:top-2"
        href="#main-content"
      >
        본문으로 건너뛰기
      </a>
      <header className="sticky top-0 z-3 h-header w-full flex-none overflow-y-hidden bg-white scrollbar-gutter-stable max-tablet:h-auto max-tablet:min-h-header max-tablet:overflow-hidden max-tablet:border-b max-tablet:border-light-gray">
        <div className="relative box-border h-full w-full max-tablet:flex max-tablet:h-auto max-tablet:min-h-header max-tablet:flex-col max-tablet:items-start max-tablet:gap-5 max-tablet:p-4">
          <Link
            to="/"
            className="absolute top-1/2 left-[max(24px,min(8.33%,calc(50%-348px)))] -translate-y-1/2 text-title1 text-title max-tablet:static max-tablet:translate-none"
            onClick={() => {
              session.reset()
              accordion.resetSearchExpandedBooks()
              session.scrollToTop()
            }}
          >
            CERTICOS BOOKS
          </Link>
          <nav
            className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-14 max-tablet:static max-tablet:h-auto max-tablet:translate-none max-tablet:gap-6"
            aria-label="주요 메뉴"
          >
            <NavLink
              to={searchHref}
              end
              className={navLinkClass}
              onClick={() => {
                if (!onSearch) {
                  session.returnToSearch()
                }
              }}
            >
              도서 검색
            </NavLink>
            <NavLink
              to="/favorites"
              className={navLinkClass}
              onClick={() => {
                if (onSearch) session.leaveSearch()
                else session.scrollToTop()
              }}
            >
              내가 찜한 책
            </NavLink>
          </nav>
        </div>
      </header>
      <main
        id="main-content"
        onScroll={onSearch ? session.noteScroll : undefined}
        className="min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto has-[dialog:modal]:overflow-y-hidden px-0 pt-20 pb-12 scrollbar-gutter-stable max-wide:px-6 max-tablet:px-4 max-tablet:py-6"
        tabIndex={-1}
      >
        <div className="mx-auto box-border w-full max-w-content">
          <Outlet context={{
            ...accordion,
            onSearchContent: session.onSearchContent,
            onSearchSubmitted: session.reset,
          }} />
        </div>
      </main>
    </div>
  )
}
