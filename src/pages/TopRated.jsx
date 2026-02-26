import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import GameCard from '../components/GameCard';
import ReviewModal from '../components/ReviewModal';
import styles from './Browse.module.css';
import podiumStyles from './TopRated.module.css';
import { renderStarsArray } from '../lib/utils';

export default function TopRated() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState(null);

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('reviews')
        .select('*, profiles(username)')
        .order('rating', { ascending: false })
        .limit(30);
      setReviews(data || []);
      setLoading(false);
    }
    fetch();
  }, []);

  const top3 = reviews.slice(0, 3);

  return (
    <div className="page-container">
      <div className={styles.header}>
        <h1 className={styles.title}>Top Rated Games</h1>
        <p className={styles.sub}>
          The highest rated game reviews from our community.
        </p>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <span className="spinner" />
        </div>
      ) : reviews.length === 0 ? (
        <div className={styles.empty}>
          <p>No reviews yet. Be the first!</p>
        </div>
      ) : (
        <>
          {top3.length === 3 && (
            <div className={podiumStyles.podium}>
              {[top3[1], top3[0], top3[2]].map((r, idx) => {
                const rank = idx === 1 ? 1 : idx === 0 ? 2 : 3;
                return (
                  <div
                    key={r.id}
                    className={`${podiumStyles.podiumCard} ${
                      rank === 1 ? podiumStyles.first : ''
                    }`}
                    onClick={() => setSelectedReview(r)}
                  >
                    <div className={podiumStyles.rank}>#{rank}</div>
                    <div className={podiumStyles.podiumTitle}>{r.title}</div>
                    <div className={podiumStyles.podiumRating}>
                      {r.rating} ★
                    </div>
                    <div className={podiumStyles.podiumTeams}>
                      {r.home_team} vs {r.away_team}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className={podiumStyles.rankedList}>
            {reviews.map((r, i) => {
              const stars = renderStarsArray(r.rating);
              return (
                <div
                  key={r.id}
                  className={podiumStyles.rankedItem}
                  onClick={() => setSelectedReview(r)}
                >
                  <span className={podiumStyles.rankNum}>#{i + 1}</span>
                  <div className={podiumStyles.rankedInfo}>
                    <div className={podiumStyles.rankedTitle}>{r.title}</div>
                    <div className={podiumStyles.rankedMeta}>
                      {r.home_team} vs {r.away_team}
                    </div>
                  </div>
                  <div className={podiumStyles.rankedRating}>
                    <div className="stars">
                      {stars.map((s, j) => (
                        <span
                          key={j}
                          className={`star ${s === 'filled' ? 'filled' : ''}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <span className={podiumStyles.rankedRatingNum}>
                      {r.rating}/5
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {selectedReview && (
        <ReviewModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
        />
      )}
    </div>
  );
}
