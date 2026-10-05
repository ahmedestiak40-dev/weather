import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { WiDaySunny, WiCloudy, WiRain, WiSnow, WiThunderstorm, WiFog } from 'react-icons/wi';
import { FaSearch, FaMapMarkerAlt, FaTint, FaWind, FaEye, FaThermometerHalf } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import WeatherChart from './WeatherChart';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

const Dashboard = () => {
  const [city, setCity] = useState('London');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState('metric');
  const { token, user } = useAuth();

  const getWeatherIcon = (iconCode) => {
    const iconMap = {
      '01d': <WiDaySunny />,
      '02d': <WiCloudy />,
      '03d': <WiCloudy />,
      '04d': <WiCloudy />,
      '09d': <WiRain />,
      '10d': <WiRain />,
      '11d': <WiThunderstorm />,
      '13d': <WiSnow />,
      '50d': <WiFog />
    };
    return iconMap[iconCode] || <WiDaySunny />;
  };

  const fetchWeather = async () => {
    if (!city.trim()) {
      toast.error('Please enter a city name');
      return;
    }

    setLoading(true);
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        axios.get(`${API_URL}/weather/current/${city}?units=${unit}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }),
        axios.get(`${API_URL}/weather/forecast/${city}?units=${unit}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
      ]);

      if (weatherRes.data.success) {
        setWeather(weatherRes.data.data);
        setForecast(forecastRes.data.data);
        toast.success(`Weather updated for ${city}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'City not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [unit]);

  const addToFavorites = async () => {
    if (!token) {
      toast.error('Please login to add favorites');
      return;
    }

    try {
      await axios.post(
        `${API_URL}/weather/favorites`,
        {
          city: weather.city,
          country: weather.country,
          lat: weather.coord?.lat || 0,
          lon: weather.coord?.lon || 0
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Added to favorites!');
    } catch (error) {
      toast.error('Failed to add to favorites');
    }
  };

  const getAQIColor = (aqi) => {
    const colors = {
      1: '#00e400',
      2: '#ffff00',
      3: '#ff7e00',
      4: '#ff0000',
      5: '#8f3f97'
    };
    return colors[aqi] || '#00e400';
  };

  const getAQIText = (aqi) => {
    const texts = {
      1: 'Good',
      2: 'Fair',
      3: 'Moderate',
      4: 'Poor',
      5: 'Very Poor'
    };
    return texts[aqi] || 'Unknown';
  };

  return (
    <div className="dashboard">
      <div className="search-section">
        <div className="search-container glass">
          <FaMapMarkerAlt className="search-icon" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && fetchWeather()}
            placeholder="Enter city name..."
            className="search-input"
          />
          <button onClick={fetchWeather} className="search-btn" disabled={loading}>
            {loading ? <div className="spinner"></div> : <FaSearch />}
          </button>
        </div>
      </div>

      {weather && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="weather-container"
        >
          <div className="weather-main glass">
            <div className="weather-header">
              <div>
                <h2>{weather.city}, {weather.country}</h2>
                <p className="weather-desc">{weather.description}</p>
              </div>
              <button onClick={addToFavorites} className="fav-btn">
                ☆ Add to Favorites
              </button>
            </div>

            <div className="weather-info">
              <div className="temp-section">
                <div className="temp-icon">
                  {getWeatherIcon(weather.icon)}
                </div>
                <div className="temp-value">
                  {Math.round(weather.temperature)}°{unit === 'metric' ? 'C' : 'F'}
                </div>
                <div className="feels-like">
                  Feels like {Math.round(weather.feelsLike)}°{unit === 'metric' ? 'C' : 'F'}
                </div>
              </div>

              <div className="details-grid">
                <div className="detail-card">
                  <FaTint className="detail-icon" />
                  <div>
                    <div className="detail-label">Humidity</div>
                    <div className="detail-value">{weather.humidity}%</div>
                  </div>
                </div>
                <div className="detail-card">
                  <FaWind className="detail-icon" />
                  <div>
                    <div className="detail-label">Wind Speed</div>
                    <div className="detail-value">
                      {weather.windSpeed} {unit === 'metric' ? 'm/s' : 'mph'}
                    </div>
                  </div>
                </div>
                <div className="detail-card">
                  <FaThermometerHalf className="detail-icon" />
                  <div>
                    <div className="detail-label">Pressure</div>
                    <div className="detail-value">{weather.pressure} hPa</div>
                  </div>
                </div>
                <div className="detail-card">
                  <FaEye className="detail-icon" />
                  <div>
                    <div className="detail-label">Visibility</div>
                    <div className="detail-value">{(weather.visibility / 1000).toFixed(1)} km</div>
                  </div>
                </div>
              </div>

              {weather.airQuality && (
                <div className="air-quality">
                  <h3>Air Quality Index</h3>
                  <div className="aqi-container">
                    <div 
                      className="aqi-indicator"
                      style={{ backgroundColor: getAQIColor(weather.airQuality.aqi) }}
                    >
                      {getAQIText(weather.airQuality.aqi)}
                    </div>
                    <div className="aqi-components">
                      <span>PM2.5: {weather.airQuality.components.pm2_5} µg/m³</span>
                      <span>PM10: {weather.airQuality.components.pm10} µg/m³</span>
                      <span>NO₂: {weather.airQuality.components.no2} µg/m³</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {forecast && (
            <div className="forecast-section glass">
              <h3>5-Day Forecast</h3>
              <div className="forecast-grid">
                {forecast.map((day, index) => (
                  <motion.div
                    key={index}
                    className="forecast-card"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="forecast-date">
                      {new Date(day.date * 1000).toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    {getWeatherIcon(day.icon)}
                    <div className="forecast-temp">
                      <span className="temp-max">{Math.round(day.tempMax)}°</span>
                      <span className="temp-min">{Math.round(day.tempMin)}°</span>
                    </div>
                    <div className="forecast-desc">{day.description}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {forecast && <WeatherChart forecastData={forecast} unit={unit} />}
        </motion.div>
      )}

      <div className="unit-toggle">
        <button 
          className={unit === 'metric' ? 'active' : ''} 
          onClick={() => setUnit('metric')}
        >
          °C
        </button>
        <button 
          className={unit === 'imperial' ? 'active' : ''} 
          onClick={() => setUnit('imperial')}
        >
          °F
        </button>
      </div>
    </div>
  );
};

export default Dashboard;