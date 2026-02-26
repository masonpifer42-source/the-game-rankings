import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getSportClass, getSportLabel } from '../lib/utils'
import GameCard from '../components/GameCard'
import ReviewModal from '../components/ReviewModal'
import styles from './Home.module.css'

const SPORTS_FILTER = [
  { value: 'all', label: 'All' },
  { value: 'nba', label: '🏀 NBA' },
  { value: 'nfl', label: '🏈 NFL' },
  { value: 'mlb', label: '⚾ MLB' },
  { value: 'nhl', label: '🏒 NHL' },
  { value: 'soccer', label: '⚽ Soccer' },
]

export default function Home() {
  const [reviews, setReviews] = useState([])
  const [featured, setFeatured] = useState(null)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [selectedReview, setSelectedReview] = useState(null)
  const [stats, setStats] = useState({ total: 0, users: 0 })

  useEffect(() => {
    fetchReviews()
    fetchStats()
  }, [filter])

  async function fetchReviews() {
    setLoading(true)
    let query = supabase
      .from('reviews')
      .select('*, profiles(username)')
      .order('created_at', { ascending: false })
      .limit(20)
  
    if (filter !== 'all') query = query.eq('sport', filter)
  
    const { data, error } = await query
    const list = data || []
    setReviews(list)
  
    if (filter === 'all' && list.length > 0) {
      const top = [...list].sort((a, b) => b.rating - a.rating)[0]
      setFeatured(top)
    } else {
      setFeatured(null)
    }
    setLoading(false)
  }

  async function fetchStats() {
    const { count: reviewCount } = await supabase
      .from('reviews').select('*', { count: 'exact', head: true })
    const { count: userCount } = await supabase
      .from('profiles').select('*', { count: 'exact', head: true })
    setStats({ total: reviewCount || 0, users: userCount || 0 })
  }

  const displayReviews = featured
    ? reviews.filter(r => r.id !== featured.id)
    : reviews

  return (
    <div className="page-container">
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroTag}>
          <span className={styles.dot} />
          Community Reviews
        </div>
        <h1 className={styles.heroTitle}>
          Rate Every<br /><em>Game.</em><br />Every Sport.
        </h1>
        <p className={styles.heroSub}>
          The community-powered platform for sports fans to review, rate, and discuss games across every league and sport.
        </p>
        <div className={styles.heroStats}>
          <div>
            <div className={styles.statNum}>{stats.total.toLocaleString()}</div>
            <div className={styles.statLabel}>Reviews Posted</div>
          </div>
          <div>
            <div className={styles.statNum}>{stats.users.toLocaleString()}</div>
            <div className={styles.statLabel}>Active Users</div>
          </div>
          <div>
            <div className={styles.statNum}>12+</div>
            <div className={styles.statLabel}>Sports Covered</div>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      {featured && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Featured Review</h2>
          </div>
          <div className={styles.featured} onClick={() => setSelectedReview(featured)}>
            <div>
              <div style={{ marginBottom: '0.75rem' }}>
                <span className={`sport-badge ${getSportClass(featured.sport)}`}>
                  {getSportLabel(featured.sport)}
                </span>
              </div>
              <div className={styles.featuredTitle}>{featured.title}</div>
              <p className={styles.featuredExcerpt}>
                {featured.review_text?.slice(0, 180)}{featured.review_text?.length > 180 ? '…' : ''}
              </p>
              <div className={styles.featuredMeta}>
                <div className="stars">
                  {[1,2,3,4,5].map(i => (
                    <span key={i} className={`star ${i <= featured.rating ? 'filled' : ''}`} style={{ fontSize: '1.1rem' }}>★</span>
                  ))}
                </div>
                <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                  by <strong style={{ color: 'var(--text)' }}>{featured.profiles?.username || 'Anonymous'}</strong>
                </span>
              </div>
            </div>
            <div className={styles.featuredScore}>
              <div className={styles.featuredRatingNum}>{featured.rating}</div>
              <div className="stars" style={{ justifyContent: 'center', gap: 3 }}>
                {[1,2,3,4,5].map(i => (
                  <span key={i} className={`star ${i <= featured.rating ? 'filled' : ''}`}>★</span>
                ))}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: "'DM Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.25rem' }}>
                Top Rated
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FILTERS + RECENT */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recent Reviews</h2>
        </div>

        <div className={styles.filters}>
          <span className={styles.filterLabel}>Sport:</span>
          {SPORTS_FILTER.map(s => (
            <button
              key={s.value}
              className={`${styles.chip} ${filter === s.value ? styles.chipActive : ''}`}
              onClick={() => setFilter(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className={styles.loadingWrap}>
            <span className="spinner" />
          </div>
        ) : displayReviews.length === 0 ? (
          <div className={styles.empty}>
            <p>No reviews yet{filter !== 'all' ? ' for this sport' : ''}.</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
              Be the first to post one!
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {displayReviews.map(r => (
              <GameCard key={r.id} review={r} onClick={setSelectedReview} />
            ))}
          </div>
        )}
      </section>

      {selectedReview && (
        <ReviewModal review={selectedReview} onClose={() => setSelectedReview(null)} />
      )}
    </div>
  )
}
