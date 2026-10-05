import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTrash, FaSearch } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Favorites.css';

const API_URL = 'http://localhost:5000/api';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    fetchFavorites();
  }, [token]);

  const fetchFavorites = async () => {
    if (!token) return;
    
    try {
      const response = await axios.get(`${API_URL}/weather/favorites`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFavorites(response.data.favorites);
    } catch (error) {
      toast.error('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (city) => {
    try {
      await axios.delete(`${API_URL}/weather/favorites/${city}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFavorites(favorites.filter(fav => fav.city !== city));
      toast.success('Removed from favorites');
    } catch (error) {
      toast.error('Failed to remove favorite');
    }
  };

  const viewWeather = (city) => {
    window.location.href = `/?city=${city}`;
  };

  if (!token) {
    return (
      <div className="favorites-container">
        <div className="favorites-message glass">
          <h2>Please login to view favorites</h2>
          <a href="/login" className="login-link">Login Here</a>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-container">
      <h1 className="favorites-title">Your Favorite Cities</h1>
      
      {loading ? (
        <div className="loading-spinner"></div>
      ) : favorites.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="no-favorites glass"
        >
          <p>No favorites yet. Start adding cities from the dashboard!</p>
        </motion.div>
      ) : (
        <div className="favorites-grid">
          <AnimatePresence>
            {favorites.map((fav, index) => (
              <motion.div
                key={fav.city}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.1 }}
                className="favorite-card glass"
              >
                <h3>{fav.city}, {fav.country}</h3>
                <div className="favorite-actions">
                  <button onClick={() => viewWeather(fav.city)} className="view-btn">
                    <FaSearch /> View Weather
                  </button>
                  <button onClick={() => removeFavorite(fav.city)} className="remove-btn">
                    <FaTrash /> Remove
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Favorites;