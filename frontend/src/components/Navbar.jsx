// frontend/src/components/Navbar.jsx

import { useState, useEffect } from 'react';
import styles from "./Navbar.module.css";
import logoVideo from "../assets/movielight.mp4";
import Avatar from './Avatar'; 
import NotificationBell from './NotificationBell';
import socket from '../socket';

export default function Navbar({ setPage, page, onSearch }) {
  
  const [query, setQuery] = useState("");
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const storedUser = localStorage.getItem("user");
  let userData = {};
  if (storedUser) {
    try {
      userData = JSON.parse(storedUser);
    } catch {
      userData = {};
    }
  }
  const isLoggedIn = !!storedUser;
  const userName = userData.name || userData.email || 'User';
  const isAdmin = userData.isAdmin === true;
  const [onlineUsers, setOnlineUsers] = useState(0);

  // Socket.io listeners
  useEffect(() => {
    socket.on('onlineUsers', (count) => {
      setOnlineUsers(count);
    });

    return () => {
      socket.off('onlineUsers');
    };
  }, []);

  const getLinkClass = (pageName) => {
    return `${styles.navLink} ${page === pageName ? styles.active : ''}`;
  };

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query);
    } else {
      onSearch("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const goHome = () => {
    onSearch(""); 
    setPage("home");
  };

  const navigateFromMore = (nextPage) => {
    setIsMoreOpen(false);
    onSearch("");
    setPage(nextPage);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("avatar_type");
    localStorage.removeItem("cartoon_avatar_svg");
    goHome();
  };

  return (
    <header className={styles.mainHeader}>
      <div className={styles.navbar}>
        {/* LEFT SECTION - Logo + Online Users */}
        <div className={styles.leftSection}>
          <button className={styles.logo} onClick={goHome} aria-label="MovieMate home">
            <video src={logoVideo} autoPlay muted loop playsInline aria-hidden="true" />
          </button>
          {isLoggedIn && (
            <div className={styles.onlineBadge}>
              <span className={styles.onlineDot}></span>
              <span>{onlineUsers} Online</span>
            </div>
          )}
        </div>

        {/* MIDDLE NAV - Updated Navigation */}
        <nav className={styles.navigation} aria-label="Main navigation">
        <ul className={styles.middleSection}>
          <li className={styles.navItem}>
            <button className={getLinkClass("home")} onClick={goHome}>Home</button>
          </li>
          <li className={styles.navItem}>
            <button className={getLinkClass("movies")} onClick={() => { onSearch(""); setPage("movies"); }}>Movies</button>
          </li>
          <li className={styles.navItem}>
            <button className={getLinkClass("tvshows")} onClick={() => { onSearch(""); setPage("tvshows"); }}>TV Shows</button>
          </li>
          <li className={styles.navItem}>
            <button className={getLinkClass("ai-search")} onClick={() => { onSearch(""); setPage("ai-search"); }}>
              AI Search
            </button>
          </li>
          <li className={`${styles.navItem} ${styles.moreItem} ${isMoreOpen ? styles.moreOpen : ""}`}>
            <button
              className={`${styles.navLink} ${isMoreOpen || ["watch-party", "library", "analytics", "recommendations", "profile", "admin", "monitoring"].includes(page) ? styles.active : ""}`}
              onClick={() => setIsMoreOpen((open) => !open)}
              aria-expanded={isMoreOpen}
              aria-haspopup="true"
            >
              More <i className={`fas fa-chevron-down ${styles.moreChevron}`} />
            </button>
            {isMoreOpen && (
              <div className={styles.moreMenu}>
                <button className={getLinkClass("watch-party")} onClick={() => navigateFromMore("watch-party")}>Watch Party</button>
                {isLoggedIn && (
                  <>
                    <button className={getLinkClass("library")} onClick={() => navigateFromMore("library")}>My Library</button>
                    <button className={getLinkClass("recommendations")} onClick={() => navigateFromMore("recommendations")}>For You</button>
                    <button className={getLinkClass("analytics")} onClick={() => navigateFromMore("analytics")}>Analytics</button>
                    <button className={getLinkClass("profile")} onClick={() => navigateFromMore("profile")}>Profile</button>
                    {isAdmin && (
                      <>
                        <button className={getLinkClass("admin")} onClick={() => navigateFromMore("admin")}>Admin dashboard</button>
                        <button className={getLinkClass("monitoring")} onClick={() => navigateFromMore("monitoring")}>Monitoring</button>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </li>
        </ul>
        </nav>

        {/* RIGHT SIDE */}
        <div className={styles.rightSection}>
          <div className={styles.searchContainer}>
            <i className={`fas fa-search ${styles.searchIcon}`} onClick={handleSearch} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search..."
              value={query} 
              onChange={(e) => setQuery(e.target.value)} 
              onKeyDown={handleKeyDown} 
            />
          </div>
          
          {isLoggedIn && <Avatar name={userName} size="medium" />}
          
          {isLoggedIn && <NotificationBell />}
          
          {isLoggedIn ? (
            <button className={styles.btn} onClick={handleLogout}>Logout</button>
          ) : (
            <button className={styles.btn} onClick={() => setPage("login")}>Login</button>
          )}
        </div>
      </div>
    </header>
  );
}