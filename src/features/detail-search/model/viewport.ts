import { fromCallback } from 'xstate'

// WebKit에서는 CSS보다 모듈이 먼저 실행될 수 있어 토큰을 읽은 뒤에만 구독 대상을 저장한다.
let mobile: MediaQueryList | undefined

function mobileQuery() {
  if (typeof document === 'undefined') return
  if (!mobile) {
    const tablet = getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-tablet').trim()
    if (tablet) mobile = window.matchMedia?.(`(width < ${tablet})`)
  }
  return mobile
}

export function isMobile() {
  return mobileQuery()?.matches ?? false
}

export const watchViewport = fromCallback(({ sendBack }) => {
  if (typeof window === 'undefined') return
  const notify = () => sendBack({ type: isMobile() ? 'MOBILE' : 'DESKTOP' })
  const subscribe = () => {
    mobileQuery()?.addEventListener('change', notify)
    notify()
  }
  if (mobileQuery()) subscribe()
  else window.addEventListener('load', subscribe, { once: true })

  return () => {
    window.removeEventListener('load', subscribe)
    mobile?.removeEventListener('change', notify)
  }
})
