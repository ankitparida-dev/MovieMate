import { useRef, useState } from 'react';
import { searchMoviesSemantically } from '../api/api';

export const useSemanticSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const handleSearch = async (searchQuery) => {
    const normalizedQuery = searchQuery.trim();
    setQuery(normalizedQuery);
    setError('');
    const currentRequestId = ++requestId.current;
    
    if (!normalizedQuery) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      const response = await searchMoviesSemantically(normalizedQuery);
      if (currentRequestId === requestId.current) {
        setResults(response.results || []);
      }
    } catch (searchError) {
      if (currentRequestId === requestId.current) {
        setResults([]);
        setError(searchError.message || 'Movie search failed. Please try again.');
      }
    } finally {
      if (currentRequestId === requestId.current) {
      setIsSearching(false);
      }
    }
  };

  return { query, results, isSearching, error, handleSearch };
};