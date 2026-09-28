import React from 'react';
import { Star, ThumbsUp, CheckCircle2 } from 'lucide-react';

export default function ReviewCard({ review }) {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        fill={i < rating ? 'var(--star-color)' : 'none'}
        color={i < rating ? 'var(--star-color)' : 'var(--text-muted)'}
      />
    ));
  };

  return (
    <div 
      className="glass-card review-card" 
      data-review-card="true"
      data-review-id={review.id}
      style={{
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}
    >
      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(6,182,212,0.2))',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.9rem',
            color: '#a5b4fc'
          }}>
            {review.author.charAt(0)}
          </div>
          <div>
            <span 
              className="review-author" 
              data-review-author={review.author}
              style={{ fontWeight: 700, fontSize: '0.95rem', color: '#fff' }}
            >
              {review.author}
            </span>
            {review.verified && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--positive-green)' }}>
                <CheckCircle2 size={12} />
                <span>Verified Buyer</span>
              </div>
            )}
          </div>
        </div>

        <span 
          className="review-date" 
          data-review-date={review.date}
          style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
        >
          {review.date}
        </span>
      </div>

      {/* Rating & Title */}
      <div>
        <div 
          className="review-rating" 
          data-review-rating={review.rating}
          style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}
        >
          {renderStars(review.rating)}
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginLeft: '6px' }}>
            {review.rating}/5
          </span>
        </div>

        <h4 
          className="review-title" 
          data-review-title={review.title}
          style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}
        >
          {review.title}
        </h4>
      </div>

      {/* Text Body */}
      <p 
        className="review-text" 
        data-review-text={review.text}
        style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: 1.6 }}
      >
        {review.text}
      </p>

      {/* Footer / Helpful */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: 'auto' }}>
        <button style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.8rem',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer'
        }}>
          <ThumbsUp size={14} />
          <span>Helpful ({review.helpful})</span>
        </button>
      </div>
    </div>
  );
}
