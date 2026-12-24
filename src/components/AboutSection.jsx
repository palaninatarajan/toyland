import React from 'react';
import { aboutFeatures } from '../data/toysData';

/**
 * AboutSection Component
 * Shares the ToyLand brand story and highlights three key features.
 */
function AboutSection() {
  return (
    <section id="about" className="section about-section reveal">
      <div className="container">
        <div className="about-wrapper">
          <div className="section-header">
            <span className="section-tag">Why ToyLand?</span>
            <h2 className="section-title">Crafted for Joyful Childhoods</h2>
            <p className="section-subtitle">
              At ToyLand, we believe playtime is where curiosity begins. Since day one, our
              mission has been to bring families safe, colorful, and thoughtfully designed
              toys that turn everyday moments into unforgettable adventures.
            </p>
          </div>

          {/* Three Feature Cards */}
          <div className="features-grid">
            {aboutFeatures.map((feature) => (
              <div key={feature.id} className="feature-card">
                <div className="feature-icon" aria-hidden="true">
                  {feature.icon}
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
