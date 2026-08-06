const SUBJECT_ACCENTS = {
  '컴퓨터 일반': {
    key: 'computer',
    color: '#2d6a9f',
    soft: 'rgba(45, 106, 159, 0.14)',
  },
  '스프레드시트 일반': {
    key: 'sheet',
    color: '#2f7d4a',
    soft: 'rgba(47, 125, 74, 0.14)',
  },
  '데이터베이스 일반': {
    key: 'db',
    color: '#8b5a2b',
    soft: 'rgba(139, 90, 43, 0.14)',
  },
}

export function getSubjectAccent(subject) {
  return (
    SUBJECT_ACCENTS[subject] || {
      key: 'default',
      color: '#475569',
      soft: 'rgba(71, 85, 105, 0.14)',
    }
  )
}

export function shuffleArray(items) {
  const next = [...items]
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}
