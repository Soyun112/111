import { useMemo, useState } from 'react'
import quizData from '../data/quiz.json'
import { getSubjectAccent, shuffleArray } from '../utils'
import styles from './Quiz.module.css'

const QUIZ_SUBJECTS = [
  { id: '컴퓨터 일반', label: '컴퓨터 일반' },
  { id: '스프레드시트 일반', label: '스프레드시트' },
  { id: '데이터베이스 일반', label: '데이터베이스' },
]

const countsBySubject = quizData.reduce((acc, item) => {
  acc[item.subject] = (acc[item.subject] || 0) + 1
  return acc
}, {})

export default function Quiz({ onGoToConcept }) {
  const [phase, setPhase] = useState('setup') // setup | playing | result
  const [subject, setSubject] = useState('컴퓨터 일반')
  const [shuffleOn, setShuffleOn] = useState(false)
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongItems, setWrongItems] = useState([])

  const availableCount = countsBySubject[subject] || 0
  const current = queue[index] ?? null
  const accent = getSubjectAccent(subject)
  const answered = selected !== null
  const isLast = index >= queue.length - 1

  const startQuiz = () => {
    const list = quizData.filter((q) => q.subject === subject)
    if (list.length === 0) return
    const next = shuffleOn ? shuffleArray(list) : [...list]
    setQueue(next)
    setIndex(0)
    setSelected(null)
    setCorrectCount(0)
    setWrongItems([])
    setPhase('playing')
  }

  const handleSelect = (optionIndex) => {
    if (answered || !current) return
    setSelected(optionIndex)
    const correct = optionIndex === current.answer
    if (correct) {
      setCorrectCount((c) => c + 1)
    } else {
      setWrongItems((prev) => [
        ...prev,
        {
          id: current.id,
          conceptId: current.conceptId,
          question: current.question,
        },
      ])
    }
  }

  const handleNext = () => {
    if (!answered) return
    if (isLast) {
      setPhase('result')
      return
    }
    setIndex((i) => i + 1)
    setSelected(null)
  }

  const handleRetry = () => {
    setPhase('setup')
    setQueue([])
    setIndex(0)
    setSelected(null)
    setCorrectCount(0)
    setWrongItems([])
  }

  const rate = useMemo(() => {
    if (queue.length === 0) return 0
    return Math.round((correctCount / queue.length) * 100)
  }, [correctCount, queue.length])

  if (phase === 'setup') {
    return (
      <div className={styles.root} style={{ '--accent': accent.color, '--accent-soft': accent.soft }}>
        <div className={styles.setupCard}>
          <h2 className={styles.setupTitle}>퀴즈 시작</h2>
          <p className={styles.setupDesc}>과목을 고르고 문제를 풀어보세요</p>

          <div className={styles.subjectList} role="list">
            {QUIZ_SUBJECTS.map((item) => {
              const count = countsBySubject[item.id] || 0
              const ready = count > 0
              const active = subject === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="listitem"
                  className={`${styles.subjectBtn} ${active ? styles.subjectActive : ''}`}
                  data-subject={item.id}
                  disabled={!ready}
                  onClick={() => setSubject(item.id)}
                >
                  <span className={styles.subjectName}>{item.label}</span>
                  <span className={styles.subjectMeta}>
                    {ready ? `${count}문항` : '문제 준비 중'}
                  </span>
                </button>
              )
            })}
          </div>

          <label className={styles.shuffleRow}>
            <input
              type="checkbox"
              checked={shuffleOn}
              onChange={(e) => setShuffleOn(e.target.checked)}
            />
            <span>문제 순서 셔플</span>
          </label>

          <button
            type="button"
            className={styles.primaryBtn}
            onClick={startQuiz}
            disabled={availableCount === 0}
          >
            {availableCount}문항 시작
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'result') {
    return (
      <div className={styles.root} style={{ '--accent': accent.color, '--accent-soft': accent.soft }}>
        <div className={styles.resultCard}>
          <p className={styles.resultLabel}>결과</p>
          <h2 className={styles.resultTitle}>
            {queue.length}문항 중 {correctCount}개 정답
          </h2>
          <p className={styles.resultRate}>정답률 {rate}%</p>

          {wrongItems.length > 0 && onGoToConcept && (
            <div className={styles.wrongBox}>
              <p className={styles.wrongTitle}>틀린 문제 복습</p>
              <ul className={styles.wrongList}>
                {wrongItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={styles.conceptLink}
                      onClick={() => onGoToConcept(item.conceptId)}
                    >
                      카드 {item.conceptId} 보기
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button type="button" className={styles.primaryBtn} onClick={handleRetry}>
            다시 풀기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.root} style={{ '--accent': accent.color, '--accent-soft': accent.soft }}>
      <div className={styles.quizTop}>
        <div className={styles.progressRow}>
          <span className={styles.progress}>
            {index + 1} / {queue.length}
          </span>
          <span className={styles.score}>맞힌 수 {correctCount}</span>
        </div>
        <span className={styles.subjectChip}>{subject}</span>
      </div>

      <div className={styles.questionPane}>
        <p className={styles.question}>{current.question}</p>

        <div className={styles.options} role="list">
          {current.options.map((option, i) => {
            let stateClass = ''
            if (answered) {
              if (i === current.answer) stateClass = styles.correct
              else if (i === selected) stateClass = styles.wrong
              else stateClass = styles.dimmed
            }
            return (
              <button
                key={`${current.id}-${i}`}
                type="button"
                role="listitem"
                className={`${styles.option} ${stateClass}`}
                onClick={() => handleSelect(i)}
                disabled={answered}
              >
                <span className={styles.optionIndex}>{i + 1}</span>
                <span className={styles.optionText}>{option}</span>
              </button>
            )
          })}
        </div>

        {answered && (
          <div className={styles.explain} role="status">
            <p className={styles.explainLabel}>
              {selected === current.answer ? '정답이에요' : '오답이에요'}
            </p>
            <p className={styles.explainText}>{current.explanation}</p>
            {selected !== current.answer && onGoToConcept && (
              <button
                type="button"
                className={styles.conceptLinkInline}
                onClick={() => onGoToConcept(current.conceptId)}
              >
                관련 학습 카드 보기 →
              </button>
            )}
          </div>
        )}
      </div>

      <div className={styles.bottomBar}>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={handleNext}
          disabled={!answered}
        >
          {isLast ? '결과 보기' : '다음 문제'}
        </button>
      </div>
    </div>
  )
}
