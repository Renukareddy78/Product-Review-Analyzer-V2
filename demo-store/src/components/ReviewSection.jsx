import React, { useState } from 'react';
import ReviewCard from './ReviewCard';
import { Sparkles, MessageSquare, Filter } from 'lucide-react';

export default function ReviewSection({ reviews, onAnalyzeClick }) {
  const [filterRating, setFilterRating] = useState('all');

  const filteredReviews = reviews.filter(r => {
    if (filterRating === 'positive') return r.rating >= 4;
    if (filterRating === 'critical') return r.rating <= 3;
    return true;
  });

  return (
    <section id="reviews-section" style={{ padding: '40px 0 80px', borderTop: '1px solid var(--border-color)' }}>
      <div className="container">
        
        {/* Section Header */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          marginBottom: '32px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MessageSquare size={24} color="var(--cyan-accent)" />
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Customer Reviews & Ratings</h2>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', marginTop: '4px' }}>
              Real feedback from verified purchasers ({reviews.length} total reviews)
            </p>
          </div>

          {/* Analyze Reviews Action Button near Customer Reviews */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              id="reviews-section-analyze-btn"
              className="btn-analyze" 
              onClick={onAnalyzeClick}
            >
              <Sparkles size={18} />
              <span>Analyze Reviews</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '28px',
          overflowX: 'auto',
          paddingBottom: '8px'
        }}>
          <Filter size={16} color="var(--text-muted)" />
          <button 
            onClick={() => setFilterRating('all')}
            style={{
              padding: '6px 16px',
              borderRadius: '9999px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: filterRating === 'all' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.06)',
              color: filterRating === 'all' ? '#fff' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)'
            }}
          >
            All Reviews ({reviews.length})
          </button>
          <button 
            onClick={() => setFilterRating('positive')}
            style={{
              padding: '6px 16px',
              borderRadius: '9999px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: filterRating === 'positive' ? 'var(--positive-green)' : 'rgba(255,255,255,0.06)',
              color: filterRating === 'positive' ? '#fff' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)'
            }}
          >
            Positive (4-5 ★)
          </button>
          <button 
            onClick={() => setFilterRating('critical')}
            style={{
              padding: '6px 16px',
              borderRadius: '9999px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: filterRating === 'critical' ? 'var(--negative-red)' : 'rgba(255,255,255,0.06)',
              color: filterRating === 'critical' ? '#fff' : 'var(--text-secondary)',
              border: '1px solid var(--border-color)'
            }}
          >
            Critical (1-3 ★)
          </button>
        </div>

        {/* Reviews Grid */}
        <div 
          id="reviews-list-container"
          className="reviews-container"
          data-reviews-container="true"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}
        >
          {filteredReviews.map(review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>

      </div>
    </section>
  );
}
