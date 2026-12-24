import React from 'react';

/**
 * Footer Component
 * Displays the ToyLand brand, social media links, and copyright notice.
 */
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-brand">
          <a href="#home" className="logo footer-logo">
            <span className="logo-icon" aria-hidden="true">
              🧸
            </span>
            <span className="logo-text">ToyLand</span>
          </a>
          <p className="footer-tagline">Where Little Dreams Come to Play!</p>
        </div>

        {/* Social Media Links */}
        <div className="social-links" aria-label="Social Media">
          <a
            href="#facebook"
            className="social-link"
            aria-label="Facebook"
            onClick={(e) => e.preventDefault()}
          >
            Facebook
          </a>
          <a
            href="#instagram"
            className="social-link"
            aria-label="Instagram"
            onClick={(e) => e.preventDefault()}
          >
            Instagram
          </a>
          <a
            href="#twitter"
            className="social-link"
            aria-label="Twitter"
            onClick={(e) => e.preventDefault()}
          >
            Twitter
          </a>
          <a
            href="#youtube"
            className="social-link"
            aria-label="YouTube"
            onClick={(e) => e.preventDefault()}
          >
            YouTube
          </a>
        </div>

        <p className="footer-copyright">
          &copy; {currentYear} ToyLand. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
