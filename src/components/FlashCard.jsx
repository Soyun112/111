import { useRef } from 'react'
import { getSubjectAccent } from '../utils'
import { useNonPassiveTouchMove, useSwipe } from '../hooks/useSwipe'
import styles from './FlashCard.module.css'

export default function FlashCard({
  card,
  flipped,
  onFlip,
  onPrev,
  onNext,
  favorited,
}) {
  const stageRef = useRef(null)
  const suppressClickRef = useRef(false)
  const accent = getSubjectAccent(card.subject)

  const handleSwipeLeft = () => {
    suppressClickRef.current = true
    onNext()
  }

  const handleSwipeRight = () => {
    suppressClickRef.current = true
    onPrev()
  }

  const { offsetX, dragging, handlers } = useSwipe({
    onSwipeLeft: handleSwipeLeft,
    onSwipeRight: handleSwipeRight,
  })

  useNonPassiveTouchMove(stageRef, handlers.onTouchMove)

  const opacity = dragging
    ? Math.max(0.55, 1 - Math.abs(offsetX) / 280)
    : 1

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    if (Math.abs(offsetX) > 12) return
    onFlip()
  }

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      style={{
        '--accent': accent.color,
        '--accent-soft': accent.soft,
        transform: `translateX(${dragging ? offsetX : 0}px) rotate(${dragging ? offsetX / 40 : 0}deg)`,
        opacity,
        transition: dragging ? 'none' : 'transform 0.22s ease, opacity 0.22s ease',
      }}
      onTouchStart={handlers.onTouchStart}
      onTouchEnd={handlers.onTouchEnd}
      onTouchCancel={handlers.onTouchCancel}
    >
      <div
        className={`${styles.surface} ${flipped ? styles.flipped : ''}`}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label={flipped ? '카드 앞면 보기' : '카드 뒷면 보기'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onFlip()
          }
        }}
      >
        <div className={`${styles.face} ${styles.front}`}>
          <div className={styles.meta}>
            <span className={styles.badge}>{card.id}</span>
            <span className={styles.subject}>{card.subject}</span>
            {favorited && (
              <span className={styles.favMark} aria-hidden="true">
                ★
              </span>
            )}
          </div>
          <h2 className={styles.title}>{card.title}</h2>
          <p className={styles.hint}>탭하면 요약 보기 · 좌우로 스와이프</p>
        </div>

        <div className={`${styles.face} ${styles.back}`}>
          <div className={styles.meta}>
            <span className={styles.badge}>{card.id}</span>
            <span className={styles.subject}>{card.subject}</span>
          </div>
          <h3 className={styles.backTitle}>{card.title}</h3>
          <ul className={styles.points}>
            {card.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
