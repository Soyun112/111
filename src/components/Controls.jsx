import styles from './Controls.module.css'

export default function Controls({
  onPrev,
  onNext,
  onShuffle,
  onToggleFavorite,
  favorited,
  canNavigate,
  hasCard,
}) {
  return (
    <div className={styles.bar}>
      <button
        type="button"
        className={styles.btn}
        onClick={onPrev}
        disabled={!canNavigate}
        aria-label="이전 카드"
      >
        이전
      </button>

      <button
        type="button"
        className={`${styles.btn} ${styles.fav} ${favorited ? styles.favOn : ''}`}
        onClick={onToggleFavorite}
        disabled={!hasCard}
        aria-label={favorited ? '별표 해제' : '별표'}
        aria-pressed={favorited}
      >
        <span aria-hidden="true">{favorited ? '★' : '☆'}</span>
      </button>

      <button
        type="button"
        className={styles.btn}
        onClick={onShuffle}
        disabled={!canNavigate}
        aria-label="카드 섞기"
      >
        셔플
      </button>

      <button
        type="button"
        className={`${styles.btn} ${styles.primary}`}
        onClick={onNext}
        disabled={!canNavigate}
        aria-label="다음 카드"
      >
        다음
      </button>
    </div>
  )
}
