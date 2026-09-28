import React, { useState } from 'react';
import Header from './components/Header';
import ProductHero from './components/ProductHero';
import ReviewSection from './components/ReviewSection';
import AnalysisModal from './components/AnalysisModal';
import { sampleProduct, sampleReviews } from './data/reviews';

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        <ProductHero 
          product={sampleProduct} 
          onAnalyzeClick={handleOpenModal} 
        />
        
        <ReviewSection 
          reviews={sampleReviews} 
          onAnalyzeClick={handleOpenModal} 
        />
      </main>

      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '30px 0',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.875rem'
      }}>
        <div className="container">
          <p>© 2026 TechVerse Demo Store — Product Review Analyzer Extension Prototype</p>
        </div>
      </footer>

      <AnalysisModal 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        reviews={sampleReviews}
        productName={sampleProduct.name}
      />
    </div>
  );
}
