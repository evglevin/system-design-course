import { type RefObject, useLayoutEffect, useState } from 'react'

/** Tracks an element's content width. Visuals are client-only, so layout effects are safe. */
export function useWidth(ref: RefObject<HTMLElement | null>, initial = 360): number {
  const [width, setWidth] = useState(initial)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return width
}
