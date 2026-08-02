import { useEffect, useRef } from 'react'

/**
 * Triggers `onLoadMore` when the returned ref's element scrolls near the bottom
 * of the viewport. The element also stays a normal focusable button in the DOM,
 * so keyboard/screen-reader users can trigger it directly instead of relying on
 * scroll position.
 */
export function useLoadMoreOnScroll(enabled: boolean, onLoadMore: () => void) {
  const sentinelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!enabled) return

    const element = sentinelRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore()
        }
      },
      { rootMargin: '200px' },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [enabled, onLoadMore])

  return sentinelRef
}
