import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle2, AlertTriangle, HelpCircle, Loader2, RefreshCw, Layers } from 'lucide-react';
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
export default function AnalysisModal({ isOpen, onClose, reviews, productName }) {
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError] = useState(null);

  const fetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          product_name: productName,
          reviews: reviews.map(r => ({
            id: r.id,
            author: r.author,
            rating: r.rating,
            title: r.title,
            text: r.text,
            date: r.date
          }))
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.detail || `Server returned status ${response.status}`);
      }

      const data = await response.json();
      setAnalysisData(data);
    } catch (err) {
      console.error("Backend fetch error:", err);
     setError(err.message || `Failed to reach the backend at ${API_BASE_URL}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAnalysis();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: '#1e293b',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        width: '100%',
        maxWidth: '680px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(30, 41, 59, 0.95)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--cyan-accent), var(--accent-primary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff'
            }}>
              <Sparkles size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>AI Review Insights</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Rule-Based Analysis Prototype</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-secondary)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {loading && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Loader2 size={40} className="spin-icon" style={{ color: 'var(--cyan-accent)', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
              <h4 style={{ fontWeight: 700, color: '#fff', fontSize: '1.1rem' }}>Analyzing Customer Feedback...</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '6px' }}>Extracting sentiment patterns, positive highlights, and key issues</p>
              <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
              `}</style>
            </div>
          )}

          {error && (
            <div style={{
              padding: '20px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#fca5a5'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, marginBottom: '8px' }}>
                <AlertTriangle size={20} />
                <span>Backend Connection Error</span>
              </div>
              <p style={{ fontSize: '0.9rem', marginBottom: '14px', lineHeight: 1.5 }}>{error}</p>
              <button 
                onClick={fetchAnalysis}
                className="btn-secondary"
                style={{ fontSize: '0.85rem', padding: '8px 16px' }}
              >
                <RefreshCw size={14} />
                <span>Retry Connection</span>
              </button>
            </div>
          )}

          {!loading && !error && analysisData && (
            <>
              {/* Sentiment Overview Banner */}
              <div style={{
                padding: '18px 20px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px'
              }}>
                <div>
                  <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>
                    Overall Sentiment
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                    <span className={`badge ${
                      analysisData.sentiment.overall_sentiment === 'Positive' ? 'badge-success' :
                      analysisData.sentiment.overall_sentiment === 'Negative' ? 'badge-danger' : 'badge-primary'
                    }`} style={{ fontSize: '1rem', padding: '6px 14px' }}>
                      {analysisData.sentiment.overall_sentiment} ({analysisData.sentiment.score}%)
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '20px', fontSize: '0.85rem' }}>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ color: 'var(--positive-green)', fontWeight: 800, fontSize: '1.2rem', display: 'block' }}>
                      {analysisData.sentiment.positive_count}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>Positive</span>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ color: 'var(--negative-red)', fontWeight: 800, fontSize: '1.2rem', display: 'block' }}>
                      {analysisData.sentiment.negative_count}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>Negative</span>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ color: 'var(--cyan-accent)', fontWeight: 800, fontSize: '1.2rem', display: 'block' }}>
                      {analysisData.sentiment.total_reviews}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>Analyzed</span>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                  Executive AI Summary
                </h4>
                <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.2)', padding: '14px', borderRadius: 'var(--radius-sm)', lineHeight: 1.6 }}>
                  {analysisData.summary}
                </p>
              </div>

              {/* Grid of Pros & Cons */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                
                {/* Positive Highlights */}
                <div style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(16, 185, 129, 0.05)',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontWeight: 700, marginBottom: '12px' }}>
                    <CheckCircle2 size={18} />
                    <span>Positive Points</span>
                  </div>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: 0 }}>
                    {analysisData.positive_points.map((pt, idx) => (
                      <li key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                        <span style={{ color: 'var(--positive-green)', fontWeight: 700 }}>•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Negative Highlights */}
                <div style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(239, 68, 68, 0.05)',
                  border: '1px solid rgba(239, 68, 68, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fca5a5', fontWeight: 700, marginBottom: '12px' }}>
                    <AlertTriangle size={18} />
                    <span>Negative Points</span>
                  </div>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: 0 }}>
                    {analysisData.negative_points.map((pt, idx) => (
                      <li key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                        <span style={{ color: 'var(--negative-red)', fontWeight: 700 }}>•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Common Issues */}
              <div style={{
                padding: '16px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--cyan-accent)', fontWeight: 700, marginBottom: '10px' }}>
                  <Layers size={18} />
                  <span>Common Issues & Key Topics</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {analysisData.common_issues.map((issue, idx) => (
                    <span key={idx} style={{
                      padding: '4px 12px',
                      borderRadius: '6px',
                      background: 'rgba(6, 182, 212, 0.12)',
                      border: '1px solid rgba(6, 182, 212, 0.25)',
                      color: '#a5f3fc',
                      fontSize: '0.825rem',
                      fontWeight: 600
                    }}>
                      {issue}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
