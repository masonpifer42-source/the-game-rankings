import { useState } from 'react'
import { useAuth } from '../lib/AuthContext'
import { useToast } from '../lib/ToastContext'
import styles from './Modal.module.css'

export default function AuthModal({ onClose }) {
  const { signIn, signUp } = useAuth()
  const { showToast } = useToast()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await signIn(email, password)
        showToast('Welcome back! 🏆')
      } else {
        if (username.length < 3) throw new Error('Username must be at least 3 characters')
        await signUp(email, password, username)
        showToast('Account created! Welcome to The Game Rankings 🎉')
      }
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} style={{ maxWidth: 420 }}>
        <button className={styles.close} onClick={onClose}>✕</button>

        <div className={styles.authTitle}>
          {mode === 'login' ? 'Welcome Back' : 'Join The Game Rankings'}
        </div>
        <p className={styles.authSub}>
          {mode === 'login'
            ? 'Log in to post reviews and join the community.'
            : 'Create a free account to start rating games.'}
        </p>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                className="form-input"
                type="text"
                placeholder="your_username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {error && <p className="error-msg">⚠️ {error}</p>}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '0.7rem', fontSize: '0.95rem', marginTop: '0.75rem' }}
          >
            {loading ? <span className="spinner" /> : mode === 'login' ? 'Log In' : 'Create Account'}
          </button>
        </form>

        <p className={styles.authSwitch}>
          {mode === 'login' ? (
            <>Don't have an account? <a onClick={() => { setMode('register'); setError('') }}>Sign Up</a></>
          ) : (
            <>Already have an account? <a onClick={() => { setMode('login'); setError('') }}>Log In</a></>
          )}
        </p>
      </div>
    </div>
  )
}
