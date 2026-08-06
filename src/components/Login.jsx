import { useEffect, useRef, useState } from 'react'
import styles from './Login.module.css'

const PASSWORD = '12345'
const AUTH_KEY = 'comhwal-auth'

export function isAuthenticated() {
  try {
    return sessionStorage.getItem(AUTH_KEY) === '1'
  } catch {
    return false
  }
}

export function clearAuth() {
  try {
    sessionStorage.removeItem(AUTH_KEY)
  } catch {
    // ignore
  }
}

export default function Login({ onSuccess }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password === PASSWORD) {
      try {
        sessionStorage.setItem(AUTH_KEY, '1')
      } catch {
        // ignore storage failures; still allow entry this session
      }
      setError('')
      onSuccess()
      return
    }
    setError('비밀번호가 올바르지 않아요')
    setPassword('')
    inputRef.current?.focus()
  }

  return (
    <div className={styles.screen}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <p className={styles.eyebrow}>컴퓨터활용능력 1급</p>
        <h1 className={styles.title}>필기 플래시카드</h1>
        <p className={styles.desc}>비밀번호를 입력해 주세요</p>

        <label className={styles.label} htmlFor="login-password">
          비밀번호
        </label>
        <input
          ref={inputRef}
          id="login-password"
          type="password"
          className={styles.input}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (error) setError('')
          }}
          inputMode="numeric"
          autoComplete="current-password"
          enterKeyHint="go"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'login-error' : undefined}
        />

        {error && (
          <p id="login-error" className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={styles.submit}>
          입장하기
        </button>
      </form>
    </div>
  )
}
