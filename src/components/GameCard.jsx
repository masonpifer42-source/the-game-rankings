import { getSportClass, getSportLabel, renderStarsArray, formatDate, getAvatarColor, getInitials } from '../lib/utils'
import styles from './GameCard.module.css'

export default function GameCard({ review, onClick }) {
  const stars = renderStarsArray(review.rating)

  return (
    <div className={styles.card} onClick={() => onClick(review)}>
      <div className={styles.meta}>
        <span className={`sport-badge ${getSportClass(review.sport)}`}>
          {getSportLabel(review.sport)}
        </span>
        <span className={styles.date}>{formatDate(review.game_date)}</span>
      </div>

      <div className={styles.title}>{review.title}</div>

      <div className={styles.score}>
        <span className={styles.team}>{review.home_team}</span>
        <span className={styles.scorePart}>
          {review.home_score ?? '–'} <span className={styles.sep}>–</span> {review.away_score ?? '–'}
        </span>
        <span className={styles.team}>{review.away_team}</span>
      </div>

      <div className={styles.footer}>
        <div className={styles.ratingRow}>
          <div className="stars">
            {stars.map((s, i) => (
              <span key={i} className={`star ${s === 'filled' ? 'filled' : ''}`}>★</span>
            ))}
          </div>
          <span className={styles.ratingVal}>{review.rating}/5</span>
        </div>

        <div className={styles.reviewer}>
          <div
            className="avatar"
            style={{
              background: getAvatarColor(review.profiles?.username || ''),
              color: '#000',
              width: 24, height: 24,
              fontSize: '0.62rem'
            }}
          >
            {getInitials(review.profiles?.username || '?')}
          </div>
          <span className={styles.reviewerName}>{review.profiles?.username || 'Anonymous'}</span>
        </div>
      </div>
    </div>
  )
}
