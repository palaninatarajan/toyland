import React from 'react';
import ProductCard from './ProductCard';
import { toysList } from '../data/toysData';

/**
 * ToysSection Component
 * Displays all 8 featured toy products in a responsive grid.
 */
function ToysSection({ onAddToCart, onBuyNow, currency }) {
  return (
    <section id="toys" className="section toys-section reveal">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Our Favorites</span>
          <h2 className="section-title">Explore Popular Toys</h2>
          <p className="section-subtitle">
            Handpicked toys designed to inspire creativity, movement, and big smiles.
          </p>
        </div>

        {/* Responsive 4-column grid of product cards */}
        <div className="toys-grid">
          {toysList.map((toy) => (
            <ProductCard
              key={toy.id}
              toy={toy}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
              currency={currency}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ToysSection;
