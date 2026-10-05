import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Settings.css';

const API_URL = 'http://localhost:5000/api';

const Settings = () => {
  const { token, user, updateUser } = useAuth();
  const [preferences, setPreferences] = useState(user?.preferences || {
    temperatureUnit: 'metric',
    language: 'en',
    theme: 'auto',
    notifications: true
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const savePreferences = async () => {
    setLoading(true);
    try {
      const response = await axios.put(
        `${API_URL}/users/preferences`,
        { preferences },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      updateUser({ ...user, preferences: response.data.preferences });
      toast.success('Preferences saved!');
    } catch (error) {
      toast.error('Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="settings-container">
        <div className="settings-message glass">
          <h2>Please login to access settings</h2>
          <a href="/login" className="login-link">Login Here</a>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-container">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="settings-card glass"
      >
        <h1>Settings</h1>
        
        <div className="settings-section">
          <h3>Temperature Unit</h3>
          <div className="settings-options">
            <button
              className={preferences.temperatureUnit === 'metric' ? 'active' : ''}
              onClick={() => handleChange('temperatureUnit', 'metric')}
            >
              Celsius (°C)
            </button>
            <button
              className={preferences.temperatureUnit === 'imperial' ? 'active' : ''}
              onClick={() => handleChange('temperatureUnit', 'imperial')}
            >
              Fahrenheit (°F)
            </button>
          </div>
        </div>
        
        <div className="settings-section">
          <h3>Language</h3>
          <select
            value={preferences.language}
            onChange={(e) => handleChange('language', e.target.value)}
            className="settings-select"
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="zh">Chinese</option>
          </select>
        </div>
        
        <div className="settings-section">
          <h3>Theme</h3>
          <div className="settings-options">
            <button
              className={preferences.theme === 'light' ? 'active' : ''}
              onClick={() => handleChange('theme', 'light')}
            >
              Light
            </button>
            <button
              className={preferences.theme === 'dark' ? 'active' : ''}
              onClick={() => handleChange('theme', 'dark')}
            >
              Dark
            </button>
            <button
              className={preferences.theme === 'auto' ? 'active' : ''}
              onClick={() => handleChange('theme', 'auto')}
            >
              Auto
            </button>
          </div>
        </div>
        
        <div className="settings-section">
          <h3>Notifications</h3>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={preferences.notifications}
              onChange={(e) => handleChange('notifications', e.target.checked)}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">
              {preferences.notifications ? 'Enabled' : 'Disabled'}
            </span>
          </label>
        </div>
        
        <button
          onClick={savePreferences}
          disabled={loading}
          className="save-btn"
        >
          {loading ? 'Saving...' : 'Save Preferences'}
        </button>
      </motion.div>
    </div>
  );
};

export default Settings;