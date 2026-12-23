import type { ReactNode } from 'react'

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <header>
        <p>CERTICOS BOOKS</p>
        <nav aria-label="주요 메뉴">
          <span>도서 검색</span>
          <span>내가 찜한 책</span>
        </nav>
      </header>
      <main>{children}</main>
    </>
  )
}
