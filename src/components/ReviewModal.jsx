import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import { useToast } from '../lib/ToastContext'
import { getSportClass, getSportLabel, renderStarsArray, formatDate, getAvatarColor, getInitials } from '../lib/utils'
import styles from './Modal.module.css'
import cardStyles from './ReviewModal.module.css'

export default function ReviewModal({ review, onClose }) {
  const { user, profile } = useAuth()
  const { showToast } = useToast()
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [loadingComments, setLoadingComments] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const stars = renderStarsArray(review.rating)

  useEffect(() => {
    fetchComments()
    // eslint-disable-next-line
  }, [review.id])

  async function fetchComments() {
    setLoadingComments(true)
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(username)')
      .eq('review_id', review.id)
      .order('created_at', { ascending: true })
    setComments(data || [])
    setLoadingComments(false)
  }

  async function handleComment(e) {
    e.preventDefault()
    if (!commentText.trim()) return
    setSubmitting(true)
    const { error } = await supabase.from('comments').insert({
      review_id: review.id,
      comment_text: commentText.trim(),
      user_id: user.id,
    })
    if (error) {
      showToast('Failed to post comment', '❌')
    } else {
      showToast('Comment posted!')
      setCommentText('')
      fetchComments()
    }
    setSubmitting(false)
  }

  function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} style={{ maxWidth: 660 }}>
        <button className={styles.close} onClick={onClose}>✕</button>

        <span className={`sport-badge ${getSportClass(review.sport)}`}>
          {getSportLabel(review.sport)}
        </span>

        <div className={cardStyles.title}>{review.title}</div>

        <div className={cardStyles.byline}>
          <div className="avatar" style={{
            background: getAvatarColor(review.profiles?.username || ''),
            color: '#000', width: 28, height: 28, fontSize: '0.7rem'
          }}>
            {getInitials(review.profiles?.username || '?')}
          </div>
          <span>by <strong>{review.profiles?.username || 'Anonymous'}</strong></span>
          <span className={cardStyles.bylineMeta}>
            · {formatDate(review.game_date)}
            {review.game_time ? ` · ${review.game_time}` : ''}
          </span>
        </div>

        <div className={cardStyles.gameInfo}>
          <div>
            <div className={cardStyles.infoLabel}>Final Score</div>
            <div className={cardStyles.infoScore}>
              {review.home_team} {review.home_score} – {review.away_score} {review.away_team}
            </div>
          </div>
        </div>

        <div className={cardStyles.ratingBox}>
          <div className={cardStyles.ratingNum}>{review.rating}</div>
          <div>
            <div className="stars" style={{ gap: 4 }}>
              {stars.map((s, i) => (
                <span key={i} className={`star ${s === 'filled' ? 'filled' : ''}`} style={{ fontSize: '1.3rem' }}>★</span>
              ))}
            </div>
            <div className={cardStyles.ratingLabel}>out of 5 stars</div>
          </div>
        </div>

        {review.review_text && (
          <div className={cardStyles.reviewText}>
            {review.review_text.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          </div>
        )}

        <div className={cardStyles.commentsSection}>
          <div className={cardStyles.commentsTitle}>
            Comments ({comments.length})
          </div>

          {loadingComments ? (
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <span className="spinner" />
            </div>
          ) : comments.length === 0 ? (
            <p className={cardStyles.noComments}>No comments yet. Be the first!</p>
          ) : (
            comments.map(c => (
              <div key={c.id} className={cardStyles.comment}>
                <div className="avatar" style={{
                  background: getAvatarColor(c.profiles?.username || ''),
                  color: '#000', width: 30, height: 30, fontSize: '0.7rem', flexShrink: 0
                }}>
                  {getInitials(c.profiles?.username || '?')}
                </div>
                <div>
                  <div className={cardStyles.commentHeader}>
                    <strong className={cardStyles.commentAuthor}>{c.profiles?.username || 'Anonymous'}</strong>
                    <span className={cardStyles.commentTime}>{timeAgo(c.created_at)}</span>
                  </div>
                  <p className={cardStyles.commentText}>{c.comment_text}</p>
                </div>
              </div>
            ))
          )}

          {user ? (
            <form onSubmit={handleComment} className={cardStyles.commentForm}>
              <textarea
                className="form-textarea"
                placeholder="Add a comment..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                style={{ minHeight: 80 }}
              />
              <button
                className="btn btn-ghost"
                type="submit"
                disabled={submitting || !commentText.trim()}
                style={{ marginTop: '0.5rem' }}
              >
                {submitting ? <span className="spinner" /> : 'Post Comment'}
              </button>
            </form>
          ) : (
            <div className={cardStyles.loginPrompt}>
              <span>
                <a onClick={onClose} style={{ color: 'var(--accent)', cursor: 'pointer' }}>Log in</a>
                {' '}to leave a comment.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
