import { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../api/baseUrl';

export const useMovieLists = () => {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLists = useCallback(async () => {
    const response = await fetch(`${API_BASE_URL}/lists`);
    if (!response.ok) throw new Error('Could not load movie lists.');
    return response.json();
  }, []);

  useEffect(() => {
    let active = true;
    fetchLists()
      .then((data) => {
        if (active) setLists(Array.isArray(data) ? data : []);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [fetchLists]);

  const refreshLists = async () => {
    try {
      const data = await fetchLists();
      setLists(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    }
  };

  const createList = async (title, description, isPublic = true) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/lists`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title,
        description,
        isPublic
      })
    });

    const data = await response.json();
    setLists([data, ...lists]);
    return data;
  };

  const addToList = async (listId, movie) => {
    const token = localStorage.getItem('token');
    await fetch(`${API_BASE_URL}/lists/${listId}/movies`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(movie)
    });

    refreshLists();
  };

  const removeFromList = async (listId, mediaId) => {
    const token = localStorage.getItem('token');
    await fetch(`${API_BASE_URL}/lists/${listId}/movies/${mediaId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    refreshLists();
  };

  const deleteList = async (listId) => {
    const token = localStorage.getItem('token');
    await fetch(`${API_BASE_URL}/lists/${listId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    refreshLists();
  };

  const likeList = async (listId) => {
    const token = localStorage.getItem('token');
    await fetch(`${API_BASE_URL}/lists/${listId}/like`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    refreshLists();
  };

  const getPublicLists = () => {
    return lists.filter(l => l.isPublic);
  };

  const getUserLists = async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/lists/user`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    return await response.json();
  };

  return {
    lists,
    loading,
    createList,
    addToList,
    removeFromList,
    deleteList,
    likeList,
    getPublicLists,
    getUserLists
  };
};