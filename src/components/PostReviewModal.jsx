import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import { useToast } from '../lib/ToastContext'
import { SPORTS } from '../lib/utils'
import styles from './Modal.module.css'
import formStyles from './PostReviewModal.module.css'

export default function PostReviewModal({ onClose, onSuccess }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedStars, setSelectedStars] = useState(0)
  const [hoverStars, setHoverStars] = useState(0)

  const [form, setForm] = useState({
    title: '', sport: '', home_team: '', away_team: '',
    home_score: '', away_score: '', game_date: '', game_time: '', review_text: ''
  })

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!selectedStars) { setError('Please select a star rating'); return }
    if (!form.sport) { setError('Please select a sport'); return }

    setLoading(true)
    const { error: err } = await supabase.from('reviews').insert({
      ...form,
      home_score: form.home_score !== '' ? parseInt(form.home_score) : null,
      away_score: form.away_score !== '' ? parseInt(form.away_score) : null,
      rating: selectedStars,
      user_id: user.id,
    })

    if (err) {
      setError(err.message)
      setLoading(false)
    } else {
      showToast('Review posted! 🏆')
      onClose()
      onSuccess?.()
    }
  }

  const displayStars = hoverStars || selectedStars

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} style={{ maxWidth: 580 }}>
        <button className={styles.close} onClick={onClose}>✕</button>

        <div className={formStyles.title}>Post a Review</div>
        <p className={formStyles.sub}>Share your take on a game you watched.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Game Title *</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g. Warriors vs Suns — Feb 14"
              value={form.title}
              onChange={e => update('title', e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Sport / League *</label>
              <select
                className="form-select"
                value={form.sport}
                onChange={e => update('sport', e.target.value)}
                required
              >
                <option value="">Select sport</option>
                {SPORTS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Game Date</label>
              <input
                className="form-input"
                type="date"
                value={form.game_date}
                onChange={e => update('game_date', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Home Team</label>
              <input
                className="form-input"
                type="text"
                placeholder="Home team"
                value={form.home_team}
                onChange={e => update('home_team', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Away Team</label>
              <input
                className="form-input"
                type="text"
                placeholder="Away team"
                value={form.away_team}
                onChange={e => update('away_team', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Home Score</label>
              <input
                className="form-input"
                type="number"
                min="0"
                placeholder="0"
                value={form.home_score}
                onChange={e => update('home_score', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Away Score</label>
              <input
                className="form-input"
                type="number"
                min="0"
                placeholder="0"
                value={form.away_score}
                onChange={e => update('away_score', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Your Rating *</label>
            <div className={formStyles.starPicker}>
              {[1,2,3,4,5].map(n => (
                <span
                  key={n}
                  className={formStyles.starBtn}
                  style={{ color: n <= displayStars ? 'var(--accent)' : 'var(--border)' }}
                  onClick={() => setSelectedStars(n)}
                  onMouseEnter={() => setHoverStars(n)}
                  onMouseLeave={() => setHoverStars(0)}
                >
                  ★
                </span>
              ))}
              {selectedStars > 0 && (
                <span className={formStyles.starLabel}>{selectedStars} / 5</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Your Review</label>
            <textarea
              className="form-textarea"
              placeholder="What made this game memorable? How was the atmosphere, the key moments, the overall quality?"
              value={form.review_text}
              onChange={e => update('review_text', e.target.value)}
            />
          </div>

          {error && <p className="error-msg">⚠️ {error}</p>}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', fontSize: '0.95rem' }}
          >
            {loading ? <span className="spinner" /> : 'Post Review →'}
          </button>
        </form>
      </div>
    </div>
  )
}
