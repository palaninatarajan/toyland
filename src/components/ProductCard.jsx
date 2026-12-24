import React, { useState } from 'react';
import { formatPrice } from '../utils/currency';

/**
 * ProductCard Component
 * Reusable card for displaying a single toy product with:
 * - Image, badge, name, star rating, description, converted price
 * - "Add to Cart" button and "Buy Now" button
 */
function ProductCard({ toy, onAddToCart, onBuyNow, currency }) {
  // Local state to show a brief "Added!" confirmation on the Add to Cart button
  const [added, setAdded] = useState(false);

  const handleAddClick = () => {
    onAddToCart(toy);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="product-card">
      {/* Product Image & Badge */}
      <div className="product-image-box">
        <span className="product-badge">{toy.badge}</span>
        <img
          src={toy.image}
          alt={toy.alt}
          className="product-image"
          loading="lazy"
          decoding="async"
        />
      </div>

      {/* Product Details */}
      <div className="product-body">
        <div className="product-header">
          <h3 className="product-title">{toy.name}</h3>
          <span className="product-rating" aria-label={`Rated ${toy.rating} out of 5`}>
            {'★'.repeat(Math.round(toy.rating))} <span className="rating-num">{toy.rating}</span>
          </span>
        </div>

        <p className="product-description">{toy.description}</p>

        <div className="product-price-row">
          <span className="product-price">{formatPrice(toy.price, currency)}</span>
          <span className="product-stock">In Stock</span>
        </div>

        {/* Action Buttons: Add to Cart & Buy Now */}
        <div className="product-actions">
          <button
            type="button"
            className={`btn ${added ? 'btn-added' : 'btn-secondary'} btn-sm`}
            onClick={handleAddClick}
          >
            {added ? 'Added! ✓' : 'Add to Cart'}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onBuyNow(toy)}
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
