// frontend/src/pages/Main.jsx

import HeroBanner from '../components/HeroBanner'; 
import SpotlightCarousel from '../components/SpotlightCarousel'; 
import MovieRow from '../components/MovieRow';
import RecentlyViewed from '../components/RecentlyViewed';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';

const HomePageContent = ({ onOpen, searchQuery, recentItems, onRemove, onClearAll, setPage }) => {
  const isLoggedIn = Boolean(localStorage.getItem('user'));

  return (
    <>
      <HeroBanner setPage={setPage} />
      
      {isLoggedIn && <SpotlightCarousel onOpen={onOpen} setPage={setPage} />}
      
      {/* Recently Viewed - Shows first when not searching */}
      {!searchQuery && recentItems.length > 0 && (
        <RecentlyViewed 
          items={recentItems}
          onItemClick={onOpen}
          onRemove={onRemove}
          onClearAll={onClearAll}
          title="Continue Watching"
        />
      )}
      
      {searchQuery ? (
        <MovieRow 
          key={searchQuery} 
          title={`Results for "${searchQuery}"`}
          path="/search/multi"
          params={{ query: searchQuery }}
          onOpen={onOpen} 
        />
      ) : (
        <>
          <MovieRow title="🔥 Trending Now" path="/trending/movie/week" onOpen={onOpen} />
          <MovieRow title="⭐ Top Rated Movies" path="/movie/top_rated" onOpen={onOpen} />
          <MovieRow title="📺 Popular TV Shows" path="/tv/popular" onOpen={onOpen} />
          <MovieRow title="🚀 Coming Soon" path="/movie/upcoming" onOpen={onOpen} />
        </>
      )}
    </>
  );
};

// Main Component
export default function Main({ onOpen, searchQuery, setPage }) {
  const { recentItems, removeFromRecentlyViewed, clearRecentlyViewed } = useRecentlyViewed();

  const handleItemClick = (item) => {
    const type = item.media_type || 'movie';
    onOpen({ ...item, type, media_type: type });
  };

  return (
    <main className="homePage">
      <HomePageContent
        onOpen={handleItemClick}
        searchQuery={searchQuery}
        recentItems={recentItems}
        onRemove={removeFromRecentlyViewed}
        onClearAll={clearRecentlyViewed}
        setPage={setPage}
      />
    </main>
  );
}