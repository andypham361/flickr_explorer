import '@testing-library/jest-dom/vitest'

// jsdom doesn't implement IntersectionObserver. Provide a no-op baseline so any
// component that observes an element doesn't crash; individual tests can still
// override window.IntersectionObserver via vi.stubGlobal to simulate an intersection.
class NoopIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null
  readonly rootMargin: string = ''
  readonly scrollMargin: string = ''
  readonly thresholds: ReadonlyArray<number> = []
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
}

if (!('IntersectionObserver' in globalThis)) {
  globalThis.IntersectionObserver = NoopIntersectionObserver
}
