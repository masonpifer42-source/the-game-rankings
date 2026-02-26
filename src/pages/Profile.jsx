import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import { useToast } from '../lib/ToastContext'
import GameCard from '../components/GameCard'
import ReviewModal from '../components/ReviewModal'
import { getAvatarColor, getInitials } from '../lib/utils'
import styles from './Profile.module.css'

export default function Profile() {
  const { user, profile } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedReview, setSelectedReview] = useState(null)

  useEffect(() => {
    if (!user) { navigate('/'); return }
    fetchMyReviews()
    // eslint-disable-next-line
  }, [user])

  async function fetchMyReviews() {
    const { data } = await supabase
      .from('reviews')
      .select('*, profiles(username)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setReviews(data || [])
    setLoading(false)
  }

  async function deleteReview(reviewId) {
    if (!confirm('Delete this review?')) return
    const { error } = await supabase.from('reviews').delete().eq('id', reviewId)
    if (error) {
      showToast('Failed to delete review', '❌')
    } else {
      showToast('Review deleted')
      setReviews(prev => prev.filter(r => r.id !== reviewId))
    }
  }

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '—'

  if (!user) return null

  return (
    <div className="page-container">
      <div className={styles.profileHeader}>
        <div
          className="avatar"
          style={{
            background: getAvatarColor(profile?.username || ''),
            color: '#000',
            width: 64, height: 64,
            fontSize: '1.2rem'
          }}
        >
          {getInitials(profile?.username || user.email)}
        </div>
        <div>
          <h1 className={styles.username}>{profile?.username || user.email}</h1>
          <p className={styles.userEmail}>{user.email}</p>
        </div>
        <div className={styles.profileStats}>
          <div>
            <div className={styles.statNum}>{reviews.length}</div>
            <div className={styles.statLabel}>Reviews</div>
          </div>
          <div>
            <div className={styles.statNum}>{avgRating}</div>
            <div className={styles.statLabel}>Avg Rating</div>
          </div>
        </div>
      </div>

      <div className={styles.sectionTitle}>My Reviews</div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <span className="spinner" />
        </div>
      ) : reviews.length === 0 ? (
        <div className={styles.empty}>
          <p>You haven't posted any reviews yet.</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
            Click "Post Review" in the navbar to get started!
          </p>
        </div>
      ) : (
        <div className={styles.reviewsList}>
          {reviews.map(r => (
            <div key={r.id} className={styles.reviewRow}>
              <div className={styles.reviewCardWrap} onClick={() => setSelectedReview(r)}>
                <GameCard review={r} onClick={() => {}} />
              </div>
              <button
                className="btn btn-danger"
                style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', whiteSpace: 'nowrap' }}
                onClick={() => deleteReview(r.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedReview && (
        <ReviewModal review={selectedReview} onClose={() => setSelectedReview(null)} />
      )}
    </div>
  )
}
