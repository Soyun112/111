import { useEffect, useRef, useState } from 'react'
import cardsData from './data/cards.json'
import { loadFavorites, saveFavorites } from './hooks/useFavorites'
import { shuffleArray } from './utils'
import FlashCard from './components/FlashCard'
import Controls from './components/Controls'
import Login, { isAuthenticated } from './components/Login'
import Quiz from './components/Quiz'
import './App.css'

const SUBJECTS = [
  { id: 'all', label: '전체' },
  { id: '컴퓨터 일반', label: '컴퓨터 일반' },
  { id: '스프레드시트 일반', label: '스프레드시트' },
  { id: '데이터베이스 일반', label: '데이터베이스' },
]

function filterCards({ subject, favoritesOnly, favorites, query }) {
  let list = cardsData

  if (subject !== 'all') {
    list = list.filter((card) => card.subject === subject)
  }

  if (favoritesOnly) {
    list = list.filter((card) => favorites.has(card.id))
  }

  const q = query.trim().toLowerCase()
  if (q) {
    list = list.filter((card) => card.title.toLowerCase().includes(q))
  }

  return list
}

export default function App() {
  const [authed, setAuthed] = useState(() => isAuthenticated())

  if (!authed) {
    return <Login onSuccess={() => setAuthed(true)} />
  }

  return <MainApp />
}

function MainApp() {
  const [mode, setMode] = useState('study') // study | quiz
  const [jumpToConceptId, setJumpToConceptId] = useState(null)

  const goToConcept = (conceptId) => {
    setJumpToConceptId(conceptId)
    setMode('study')
  }

  return (
    <div className="app">
      <div className="mode-tabs" role="tablist" aria-label="학습 모드">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'study'}
          className={`mode-tab ${mode === 'study' ? 'active' : ''}`}
          onClick={() => setMode('study')}
        >
          학습
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'quiz'}
          className={`mode-tab ${mode === 'quiz' ? 'active' : ''}`}
          onClick={() => setMode('quiz')}
        >
          퀴즈
        </button>
      </div>

      {mode === 'study' ? (
        <StudyMode
          jumpToConceptId={jumpToConceptId}
          onJumpHandled={() => setJumpToConceptId(null)}
        />
      ) : (
        <Quiz onGoToConcept={goToConcept} />
      )}
    </div>
  )
}

function StudyMode({ jumpToConceptId, onJumpHandled }) {
  const [subject, setSubject] = useState('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [favorites, setFavorites] = useState(() => loadFavorites())
  const [query, setQuery] = useState('')
  const [deck, setDeck] = useState(() => cardsData)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const favoritesRef = useRef(favorites)

  // Reset deck when subject / favorites-only / search changes
  useEffect(() => {
    setDeck(filterCards({ subject, favoritesOnly, favorites, query }))
    setIndex(0)
    setFlipped(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, favoritesOnly, query])

  // In favorites-only view, drop cards that were unfavorited
  useEffect(() => {
    if (favoritesRef.current === favorites) return
    favoritesRef.current = favorites
    if (!favoritesOnly) return
    setDeck((prev) => prev.filter((card) => favorites.has(card.id)))
  }, [favorites, favoritesOnly])

  useEffect(() => {
    if (deck.length === 0) {
      setIndex(0)
      return
    }
    if (index >= deck.length) {
      setIndex(deck.length - 1)
      setFlipped(false)
    }
  }, [deck, index])

  // Jump from quiz wrong answers → matching study card
  useEffect(() => {
    if (!jumpToConceptId) return

    setFavoritesOnly(false)
    setQuery('')
    setSubject('all')
    setDeck(cardsData)
    const i = cardsData.findIndex((c) => c.id === jumpToConceptId)
    setIndex(i >= 0 ? i : 0)
    setFlipped(false)
    onJumpHandled?.()
  }, [jumpToConceptId, onJumpHandled])

  const current = deck[index] ?? null
  const favorited = current ? favorites.has(current.id) : false
  const canNavigate = deck.length > 1

  const goPrev = () => {
    if (deck.length === 0) return
    setIndex((i) => (i - 1 + deck.length) % deck.length)
    setFlipped(false)
  }

  const goNext = () => {
    if (deck.length === 0) return
    setIndex((i) => (i + 1) % deck.length)
    setFlipped(false)
  }

  const toggleFlip = () => {
    if (!current) return
    setFlipped((f) => !f)
  }

  const toggleFavorite = () => {
    if (!current) return
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(current.id)) next.delete(current.id)
      else next.add(current.id)
      saveFavorites(next)
      return next
    })
  }

  const shuffleDeck = () => {
    if (deck.length < 2) return
    const currentId = current?.id
    const shuffled = shuffleArray(deck)
    setDeck(shuffled)
    const newIndex = shuffled.findIndex((c) => c.id === currentId)
    setIndex(newIndex >= 0 ? newIndex : 0)
    setFlipped(false)
  }

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goNext()
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (tag === 'BUTTON' && e.key === 'Enter') return
        e.preventDefault()
        toggleFlip()
      } else if (e.key === 'f' || e.key === 'F' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        toggleFavorite()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const emptyFavorites = favoritesOnly && favorites.size === 0
  const emptySearch = !emptyFavorites && query.trim() && deck.length === 0

  return (
    <>
      <header className="top">
        <div className="brand-row">
          <div className="brand">
            <h1>컴활 1급 필기</h1>
            <p className="subtitle">플래시카드</p>
          </div>
          <button
            type="button"
            className={`fav-toggle ${favoritesOnly ? 'active' : ''}`}
            onClick={() => setFavoritesOnly((v) => !v)}
            aria-pressed={favoritesOnly}
          >
            <span aria-hidden="true">⭐</span>
            <span>모아보기</span>
            <span className="fav-count">{favorites.size}</span>
          </button>
        </div>

        <div className="tabs" role="tablist" aria-label="과목 필터">
          {SUBJECTS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={subject === item.id}
              data-subject={item.id}
              className={`tab ${subject === item.id ? 'active' : ''}`}
              onClick={() => setSubject(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="search-row">
          <label className="sr-only" htmlFor="card-search">
            제목 검색
          </label>
          <input
            id="card-search"
            type="search"
            className="search"
            placeholder="제목 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            enterKeyHint="search"
            autoComplete="off"
          />
          <div className="progress" aria-live="polite">
            {deck.length === 0 ? '0 / 0' : `${index + 1} / ${deck.length}`}
          </div>
        </div>
      </header>

      <main className="main">
        {current ? (
          <FlashCard
            key={current.id}
            card={current}
            flipped={flipped}
            onFlip={toggleFlip}
            onPrev={goPrev}
            onNext={goNext}
            favorited={favorited}
          />
        ) : (
          <div className="empty" role="status">
            {emptyFavorites || (favoritesOnly && deck.length === 0) ? (
              <>
                <p>아직 별표한 카드가 없어요.</p>
                <p className="empty-sub">카드의 ★를 눌러 모아보세요</p>
              </>
            ) : emptySearch ? (
              <>
                <p>검색 결과가 없어요.</p>
                <p className="empty-sub">다른 제목으로 검색해 보세요</p>
              </>
            ) : (
              <p>표시할 카드가 없어요.</p>
            )}
          </div>
        )}
      </main>

      <Controls
        onPrev={goPrev}
        onNext={goNext}
        onShuffle={shuffleDeck}
        onToggleFavorite={toggleFavorite}
        favorited={favorited}
        canNavigate={canNavigate}
        hasCard={Boolean(current)}
      />
    </>
  )
}
