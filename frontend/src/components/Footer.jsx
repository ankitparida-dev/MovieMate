import React from 'react';
import styles from './Footer.module.css';
import tmdbLogo from '../assets/tmdb-logo.svg';

const Footer = ({ setPage }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerContent}>
          
          {/* Logo Section */}
          <div className={styles.footerSection}>
            <h3 className={styles.logo}>MovieMate</h3>
            <p className={styles.description}>
              Discover films and series, curate your watchlist, and keep track of what you love.
            </p>
          </div>

          {/* Quick Links */}
          <div className={styles.footerSection}>
            <h3>Quick Links</h3>
            <ul className={styles.footerLinks}>
              <li><button onClick={() => setPage("home")}>Home</button></li>
              <li><button onClick={() => setPage("movies")}>Movies</button></li>
              <li><button onClick={() => setPage("tvshows")}>TV shows</button></li>
              <li><button onClick={() => setPage("ai-search")}>AI search</button></li>
            </ul>
          </div>

          {/* Explore Section */}
          <div className={styles.footerSection}>
            <h3>Explore</h3>
            <ul className={styles.footerLinks}>
              <li><button onClick={() => setPage("library")}>My library</button></li>
              <li><button onClick={() => setPage("recommendations")}>For you</button></li>
              <li><button onClick={() => setPage("watch-party")}>Watch party</button></li>
              <li><button onClick={() => setPage("profile")}>Profile</button></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className={styles.footerBottom}>
          <p>&copy; {currentYear} MovieMate. All rights reserved.</p>

          <div className={styles.tmdbCredit}>
            <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
            {tmdbLogo && <img src={tmdbLogo} alt="The Movie Database" className={styles.tmdbLogo} />}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;