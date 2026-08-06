import { useCallback, useEffect, useRef, useState } from 'react'

const SWIPE_THRESHOLD = 56
const SWIPE_VELOCITY = 0.35

/**
 * Horizontal swipe detection for flashcard navigation.
 * Ignores mostly-vertical gestures so card content can still scroll.
 */
export function useSwipe({ onSwipeLeft, onSwipeRight, enabled = true }) {
  const startRef = useRef(null)
  const [offsetX, setOffsetX] = useState(0)
  const [dragging, setDragging] = useState(false)

  const reset = useCallback(() => {
    startRef.current = null
    setOffsetX(0)
    setDragging(false)
  }, [])

  const onTouchStart = useCallback(
    (e) => {
      if (!enabled) return
      const t = e.touches[0]
      startRef.current = {
        x: t.clientX,
        y: t.clientY,
        time: Date.now(),
        locked: null,
      }
      setDragging(true)
    },
    [enabled],
  )

  const onTouchMove = useCallback(
    (e) => {
      if (!enabled || !startRef.current) return
      const t = e.touches[0]
      const dx = t.clientX - startRef.current.x
      const dy = t.clientY - startRef.current.y

      if (startRef.current.locked === null) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        startRef.current.locked = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'
      }

      if (startRef.current.locked === 'v') {
        setOffsetX(0)
        return
      }

      // Prevent page scroll while swiping horizontally
      e.preventDefault()
      setOffsetX(dx)
    },
    [enabled],
  )

  const onTouchEnd = useCallback(() => {
    if (!enabled || !startRef.current) {
      reset()
      return
    }

    const dx = offsetX
    const dt = Math.max(Date.now() - startRef.current.time, 1)
    const velocity = Math.abs(dx) / dt
    const locked = startRef.current.locked
    const shouldSwipe =
      locked === 'h' && (Math.abs(dx) >= SWIPE_THRESHOLD || velocity >= SWIPE_VELOCITY)

    if (shouldSwipe) {
      if (dx < 0) onSwipeLeft?.()
      else onSwipeRight?.()
    }

    reset()
  }, [enabled, offsetX, onSwipeLeft, onSwipeRight, reset])

  const onTouchCancel = useCallback(() => {
    reset()
  }, [reset])

  return {
    offsetX,
    dragging,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel,
    },
  }
}

/** Attach non-passive touchmove so preventDefault works during horizontal swipe. */
export function useNonPassiveTouchMove(ref, handler, enabled = true) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return undefined

    const listener = (e) => handler(e)
    el.addEventListener('touchmove', listener, { passive: false })
    return () => el.removeEventListener('touchmove', listener)
  }, [ref, handler, enabled])
}
