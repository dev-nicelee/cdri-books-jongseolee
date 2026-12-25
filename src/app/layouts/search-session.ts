type SearchSession = {
  href: string
  scrollY: number
}

const INITIAL_SESSION: SearchSession = { href: '/', scrollY: 0 }

let session: SearchSession = INITIAL_SESSION
let pendingScrollY: number | null = null
let lastScrollY = 0
let lastScrollAt = 0
let scrollBeforeJump = 0

function toSearchHref(href: string) {
  if (!href.startsWith('/') || href.startsWith('/favorites')) {
    return '/'
  }

  return href
}

export function rememberSearchSession(href: string, scrollY: number) {
  session = {
    href: toSearchHref(href),
    scrollY: Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0,
  }
}

export function readSearchSessionHref() {
  return session.href
}

export function beginSearchScrollRestore() {
  pendingScrollY = session.scrollY
}

export function peekPendingSearchScroll() {
  return pendingScrollY
}

export function clearPendingSearchScroll() {
  pendingScrollY = null
}

export function noteSearchScroll(scrollY: number) {
  const now = performance.now()
  if (scrollY < 2 && lastScrollY > 8 && now - lastScrollAt < 250) {
    scrollBeforeJump = lastScrollY
  } else if (scrollY > 0) {
    scrollBeforeJump = scrollY
  } else {
    scrollBeforeJump = 0
  }

  lastScrollY = scrollY
  lastScrollAt = now
}

export function getScrollContainer() {
  return document.getElementById('main-content')
}

export function readPageScrollY() {
  const main = getScrollContainer()
  if (main) {
    return main.scrollTop
  }

  return window.scrollY
}

export function readScrollYToRemember() {
  const scrollY = readPageScrollY()
  if (scrollY > 0) {
    return scrollY
  }

  if (scrollBeforeJump > 0 && performance.now() - lastScrollAt < 300) {
    return scrollBeforeJump
  }

  return 0
}

export function resetSearchSession() {
  session = INITIAL_SESSION
  pendingScrollY = null
  lastScrollY = 0
  lastScrollAt = 0
  scrollBeforeJump = 0
}

export function scrollPageTo(scrollY: number) {
  const main = getScrollContainer()
  if (main) {
    main.scrollTo(0, scrollY)
    return
  }

  window.scrollTo(0, scrollY)
}
