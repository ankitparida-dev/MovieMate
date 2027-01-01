import axios from 'axios';
import { API_BASE_URL } from './baseUrl';

  // ... leave your getWatchProviders and getAvailableCountries functions exactly as they are

export const platformApi = {
  // Get watch providers for a movie or TV show
  getWatchProviders: async (mediaType, id, country = 'IN') => {
    try {
      const response = await axios.get(`${API_BASE_URL}/platforms/${mediaType}/${id}`, {
        params: { country }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching watch providers:', error);
      return null;
    }
  },
  
  // Get available countries
  getAvailableCountries: async (mediaType, id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/platforms/${mediaType}/${id}/countries`);
      return response.data;
    } catch (error) {
      console.error('Error fetching countries:', error);
      return null;
    }
  }
};