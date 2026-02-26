import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import GameCard from '../components/GameCard'
import ReviewModal from '../components/ReviewModal'
import styles from './Browse.module.css'
import { SPORTS } from '../lib/utils'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'top', label: 'Top Rated' },
  { value: 'low', label: 'Lowest Rated' },
]

export default function Browse() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [sport, setSport] = useState('')
  const [sort, setSort] = useState('newest')
  const [search, setSearch] = useState('')
  const [selectedReview, setSelectedReview] = useState(null)

  useEffect(() => {
    fetchReviews()
    // eslint-disable-next-line
  }, [sport, sort])

  async function fetchReviews() {
    setLoading(true)
    let query = supabase
      .from('reviews')
      .select('*, profiles(username)')

    if (sport) query = query.eq('sport', sport)

    if (sort === 'newest') query = query.order('created_at', { ascending: false })
    else if (sort === 'oldest') query = query.order('created_at', { ascending: true })
    else if (sort === 'top') query = query.order('rating', { ascending: false })
    else if (sort === 'low') query = query.order('rating', { ascending: true })

    const { data } = await query.limit(50)
    setReviews(data || [])
    setLoading(false)
  }

  const filtered = search.trim()
    ? reviews.filter(r =>
        r.title?.toLowerCase().includes(search.toLowerCase()) ||
        r.home_team?.toLowerCase().includes(search.toLowerCase()) ||
        r.away_team?.toLowerCase().includes(search.toLowerCase())
      )
    : reviews

  return (
    <div className="page-container">
      <div className={styles.header}>
        <h1 className={styles.title}>Browse Reviews</h1>
        <p className={styles.sub}>Explore all game reviews from the community.</p>
      </div>

      <div className={styles.controls}>
        <input
          className="form-input"
          style={{ maxWidth: 300 }}
          type="text"
          placeholder="Search by game or team..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          style={{ maxWidth: 180 }}
          value={sport}
          onChange={e => setSport(e.target.value)}
        >
          <option value="">All Sports</option>
          {SPORTS.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <select
          className="form-select"
          style={{ maxWidth: 180 }}
          value={sort}
          onChange={e => setSort(e.target.value)}
        >
          {SORT_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className={styles.loading}><span className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>
          <p>No reviews found.</p>
        </div>
      ) : (
        <>
          <p className={styles.count}>{filtered.length} review{filtered.length !== 1 ? 's' : ''}</p>
          <div className={styles.grid}>
            {filtered.map(r => (
              <GameCard key={r.id} review={r} onClick={setSelectedReview} />
            ))}
          </div>
        </>
      )}

      {selectedReview && (
        <ReviewModal review={selectedReview} onClose={() => setSelectedReview(null)} />
      )}
    </div>
  )
}
