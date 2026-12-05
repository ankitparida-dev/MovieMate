import { useState, useEffect } from 'react';
import { getRecommendations as fetchRecommendations } from '../api/api';

export const useRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchRecommendations()
      .then((response) => {
        if (active) setRecommendations(response.recommendations || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load recommendations.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, []);

  return { recommendations, isLoading, error };
};