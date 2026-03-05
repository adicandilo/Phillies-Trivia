import { useState, useEffect, useRef, useCallback } from 'react'
import { players } from './data/players'
import './App.css'

const MAX_GUESSES = 5

function App() {
  const [target, setTarget] = useState(null)
  const [cluesRevealed, setCluesRevealed] = useState(1)
  const [guesses, setGuesses] = useState([])
  const [gameStatus, setGameStatus] = useState('playing') // 'playing' | 'won' | 'lost'
  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const wrapperRef = useRef(null)
  const inputRef = useRef(null)

  const startNewGame = useCallback(() => {
    const idx = Math.floor(Math.random() * players.length)
    setTarget(players[idx])
    setCluesRevealed(1)
    setGuesses([])
    setGameStatus('playing')
    setQuery('')
    setShowDropdown(false)
    setFocusedIndex(-1)
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [])

  useEffect(() => {
    startNewGame()
  }, [startNewGame])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const guessedNames = guesses.map(g => g.name.toLowerCase())

  const suggestions = query.length >= 1
    ? players
        .filter(p =>
          p.name.toLowerCase().includes(query.toLowerCase()) &&
          !guessedNames.includes(p.name.toLowerCase())
        )
        .slice(0, 8)
    : []

  const submitGuess = (name) => {
    if (gameStatus !== 'playing' || !name.trim()) return
    const player = players.find(p => p.name.toLowerCase() === name.toLowerCase())
    if (!player) return

    const isCorrect = player.id === target.id
    const newGuesses = [...guesses, { name: player.name, correct: isCorrect }]
    setGuesses(newGuesses)
    setQuery('')
    setShowDropdown(false)
    setFocusedIndex(-1)

    if (isCorrect) {
      setGameStatus('won')
    } else if (newGuesses.length >= MAX_GUESSES) {
      setGameStatus('lost')
    } else {
      setCluesRevealed(c => Math.min(c + 1, MAX_GUESSES))
    }
  }

  const handleInputChange = (e) => {
    setQuery(e.target.value)
    setShowDropdown(true)
    setFocusedIndex(-1)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setFocusedIndex(i => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setFocusedIndex(i => Math.max(i - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (focusedIndex >= 0 && suggestions[focusedIndex]) {
        submitGuess(suggestions[focusedIndex].name)
      } else if (suggestions.length === 1) {
        submitGuess(suggestions[0].name)
      } else {
        const exact = players.find(p => p.name.toLowerCase() === query.toLowerCase())
        if (exact) submitGuess(exact.name)
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false)
    }
  }

  const getScoreLabel = (n) => ['', 'Perfect!', 'Excellent!', 'Great!', 'Good', 'Phew!'][n] || ''
  const getScoreEmoji = (n) => ['', '🌟', '🎯', '👏', '💪', '😅'][n] || ''

  if (!target) return null

  const guessNumber = guesses.length + 1
  const cluesRemaining = MAX_GUESSES - cluesRevealed

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-logo">
              <svg className="phillies-p-svg" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
                <circle cx="40" cy="40" r="38" fill="#E81828" stroke="white" strokeWidth="3"/>
                <text
                  x="40" y="58"
                  textAnchor="middle"
                  fontFamily="Satisfy, cursive"
                  fontSize="54"
                  fontWeight="bold"
                  fill="white"
                  stroke="white"
                  strokeWidth="0.5"
                >P</text>
              </svg>
            </div>
            <div className="brand-text">
              <h1 className="brand-title">Phillies Trivia</h1>
              <p className="brand-subtitle">Guess the player in as few clues as possible</p>
            </div>
          </div>
          <button className="btn-new-game" onClick={startNewGame}>
            New Game
          </button>
        </div>
      </header>

      <main className="main">
        {/* Clue Cards */}
        <section className="clues-section">
          {[1, 2, 3, 4, 5].map((n) => {
            const isRevealed = n <= cluesRevealed
            return (
              <div
                key={n}
                className={`clue-card ${isRevealed ? 'clue-revealed' : 'clue-locked'}`}
              >
                <div className="clue-header">
                  <span className="clue-badge">Clue {n}</span>
                  {!isRevealed && <span className="lock-icon">🔒</span>}
                </div>
                {isRevealed ? (
                  <p className="clue-text">{target.clues[n - 1]}</p>
                ) : (
                  <p className="clue-locked-text">
                    Revealed after guess {n - 1}
                  </p>
                )}
              </div>
            )
          })}
        </section>

        {/* Win State */}
        {gameStatus === 'won' && (
          <div className="result result-win">
            <div className="result-emoji">{getScoreEmoji(guesses.length)}</div>
            <h2 className="result-title">{getScoreLabel(guesses.length)}</h2>
            <p className="result-answer">{target.name}</p>
            <p className="result-sub">
              Solved in <strong>{guesses.length}</strong> guess{guesses.length !== 1 ? 'es' : ''}
            </p>
            <button className="btn-play-again" onClick={startNewGame}>
              Play Again
            </button>
          </div>
        )}

        {/* Loss State */}
        {gameStatus === 'lost' && (
          <div className="result result-loss">
            <div className="result-emoji">😔</div>
            <h2 className="result-title">Better luck next time!</h2>
            <p className="result-label">The answer was:</p>
            <p className="result-answer">{target.name}</p>
            <button className="btn-play-again" onClick={startNewGame}>
              Try Again
            </button>
          </div>
        )}

        {/* Guess Input */}
        {gameStatus === 'playing' && (
          <div className="guess-section">
            <div className="guess-meta">
              <span className="guess-counter">Guess {guessNumber} of {MAX_GUESSES}</span>
              {cluesRemaining > 0 && (
                <span className="clues-remaining">
                  {cluesRemaining} more clue{cluesRemaining !== 1 ? 's' : ''} to unlock
                </span>
              )}
              {cluesRemaining === 0 && (
                <span className="clues-remaining final">All clues revealed — final guess!</span>
              )}
            </div>

            <div className="autocomplete-wrapper" ref={wrapperRef}>
              <input
                ref={inputRef}
                type="text"
                className="guess-input"
                placeholder="Type a Phillies player's name..."
                value={query}
                onChange={handleInputChange}
                onFocus={() => query.length >= 1 && setShowDropdown(true)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                spellCheck={false}
              />
              {showDropdown && suggestions.length > 0 && (
                <ul className="suggestions-list">
                  {suggestions.map((p, i) => (
                    <li
                      key={p.id}
                      className={`suggestion-item ${i === focusedIndex ? 'focused' : ''}`}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        submitGuess(p.name)
                      }}
                      onMouseEnter={() => setFocusedIndex(i)}
                    >
                      {p.name}
                    </li>
                  ))}
                </ul>
              )}
              {showDropdown && query.length >= 1 && suggestions.length === 0 && (
                <div className="no-results">No players found matching "{query}"</div>
              )}
            </div>
          </div>
        )}

        {/* Guess History */}
        {guesses.length > 0 && (
          <div className="guess-history">
            <h3 className="history-title">Previous Guesses</h3>
            <ul className="history-list">
              {guesses.map((g, i) => (
                <li
                  key={i}
                  className={`history-item ${g.correct ? 'history-correct' : 'history-wrong'}`}
                >
                  <span className="history-mark">{g.correct ? '✓' : '✗'}</span>
                  <span className="history-name">{g.name}</span>
                  {!g.correct && i < MAX_GUESSES - 1 && (
                    <span className="history-unlock">→ Clue {i + 2} unlocked</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>{players.length} players from across Phillies history · Guess responsibly 🔴</p>
      </footer>
    </div>
  )
}

export default App
