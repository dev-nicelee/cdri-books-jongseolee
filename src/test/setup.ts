import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '@testing-library/jest-dom/vitest'

type ObserverRecord = {
  callback: IntersectionObserverCallback
  elements: Element[]
}

const observers: ObserverRecord[] = []

class TestIntersectionObserver implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = ''
  readonly thresholds = []
  readonly scrollMargin = ''
  private readonly record: ObserverRecord

  constructor(callback: IntersectionObserverCallback) {
    this.record = { callback, elements: [] }
    observers.push(this.record)
  }

  observe(element: Element) {
    this.record.elements.push(element)
  }

  unobserve(element: Element) {
    this.record.elements = this.record.elements.filter((item) => item !== element)
  }

  disconnect() {
    this.record.elements = []
  }

  takeRecords() {
    return []
  }
}

globalThis.IntersectionObserver =
  TestIntersectionObserver as unknown as typeof IntersectionObserver

if (typeof window !== 'undefined') {
  window.scrollTo = (() => {}) as typeof window.scrollTo
  HTMLElement.prototype.scrollTo = function scrollTo() {}
}

export function triggerLoadMore() {
  for (const observer of observers) {
    if (observer.elements.length === 0) {
      continue
    }
    observer.callback(
      observer.elements.map(
        (target) =>
          ({
            isIntersecting: true,
            target,
          }) as IntersectionObserverEntry,
      ),
      observer as unknown as IntersectionObserver,
    )
  }
}

afterEach(() => {
  cleanup()
  observers.length = 0
})
