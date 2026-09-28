import React from 'react';
import { Star, Shield, Truck, RotateCcw, Sparkles, ShoppingCart, Zap } from 'lucide-react';

export default function ProductHero({ product, onAnalyzeClick }) {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={18}
        fill={i < Math.floor(rating) ? 'var(--star-color)' : 'none'}
        color={i < Math.floor(rating) ? 'var(--star-color)' : 'var(--text-muted)'}
      />
    ));
  };

  return (
    <section style={{ padding: '40px 0 60px' }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '48px',
          alignItems: 'start'
        }}>
          {/* Product Image Section */}
          <div className="glass-card" style={{
            padding: '24px',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at center, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.95))'
          }}>
            <span className="badge badge-primary" style={{ position: 'absolute', top: '20px', left: '20px' }}>
              Flagship Audio
            </span>

            <img
              src={product.image}
              alt={product.name}
              style={{
                width: '100%',
                maxHeight: '420px',
                objectFit: 'contain',
                borderRadius: 'var(--radius-sm)',
                filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.6))',
                transition: 'transform 0.4s ease'
              }}
            />
          </div>

          {/* Product Details Section */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {product.brand}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>•</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--positive-green)', fontWeight: 600 }}>In Stock (Ready to Ship)</span>
            </div>

            <h1 
              className="product-title" 
              data-product-title={product.name}
              style={{
                fontSize: '2.25rem',
                fontWeight: 800,
                lineHeight: 1.2,
                marginBottom: '16px',
                color: 'var(--text-primary)'
              }}
            >
              {product.name}
            </h1>

            {/* Rating Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div 
                className="product-rating" 
                data-product-rating={product.rating}
                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                {renderStars(product.rating)}
              </div>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{product.rating}</span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                ({product.reviewCount} customer reviews)
              </span>
            </div>

            {/* Price Row */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '24px' }}>
              <span 
                className="product-price" 
                data-product-price={product.price}
                style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff' }}
              >
                ${product.price}
              </span>
              {product.originalPrice && (
                <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                  ${product.originalPrice}
                </span>
              )}
              <span className="badge badge-success">Save ${(product.originalPrice - product.price).toFixed(2)}</span>
            </div>

            {/* Description */}
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '28px', lineHeight: 1.7 }}>
              {product.description}
            </p>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginBottom: '32px' }}>
              <button className="btn-primary" style={{ flex: '1', minWidth: '180px', justifyContent: 'center' }}>
                <ShoppingCart size={20} />
                <span>Add to Cart</span>
              </button>

              <button 
                id="in-page-analyze-btn"
                className="btn-analyze" 
                onClick={onAnalyzeClick}
                style={{ flex: '1', minWidth: '200px', justifyContent: 'center' }}
              >
                <Sparkles size={20} />
                <span>Analyze Reviews</span>
              </button>
            </div>

            {/* Feature Highlights */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              paddingTop: '20px',
              borderTop: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <Truck size={18} color="var(--cyan-accent)" />
                <span>Free Express Shipping</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <Shield size={18} color="var(--positive-green)" />
                <span>2-Year Warranty</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <RotateCcw size={18} color="var(--accent-primary)" />
                <span>30-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
