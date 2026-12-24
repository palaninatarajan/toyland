import React from 'react';

/**
 * Hero Component
 * The main welcome banner with the headline "Where Little Dreams Come to Play!",
 * a short description, call-to-action buttons, and a playful toy illustration.
 */
function Hero() {
  return (
    <section id="home" className="hero">
      <div className="container hero-container">
        {/* Left Column: Text & CTA Buttons */}
        <div className="hero-content">
          <span className="hero-pill">✨ New Playtime Collection 2026</span>
          <h1 className="hero-title">Where Little Dreams Come to Play!</h1>
          <p className="hero-description">
            Discover a magical world of safe, colorful, and imagination-sparking toys.
            From cuddly teddy bears to speedy RC cars, we bring smiles to every playroom.
          </p>

          <div className="hero-actions">
            <a href="#toys" className="btn btn-primary btn-lg">
              Explore Toys
            </a>
            <a href="#about" className="btn btn-secondary btn-lg">
              Learn More
            </a>
          </div>
        </div>

        {/* Right Column: Attractive Toy Image */}
        <div className="hero-image-wrapper">
          <img
            src="/images/hero-toys.jpg"
            alt="Colorful collection of kids toys including a teddy bear, building blocks, rocket, and RC car"
            className="hero-image"
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;
