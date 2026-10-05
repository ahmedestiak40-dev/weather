const axios = require('axios');
const User = require('../models/User');

const getWeatherData = async (city, units = 'metric') => {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${units}&appid=${process.env.OPENWEATHER_API_KEY}`
    );
    return response.data;
  } catch (error) {
    throw new Error('City not found');
  }
};

const getForecastData = async (city, units = 'metric') => {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=${units}&appid=${process.env.OPENWEATHER_API_KEY}`
    );
    return response.data;
  } catch (error) {
    throw new Error('Forecast data not available');
  }
};

const getAirQuality = async (lat, lon) => {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHER_API_KEY}`
    );
    return response.data;
  } catch (error) {
    return null;
  }
};

exports.getCurrentWeather = async (req, res) => {
  try {
    const { city } = req.params;
    const { units = 'metric' } = req.query;
    
    const weatherData = await getWeatherData(city, units);
    const airQuality = await getAirQuality(weatherData.coord.lat, weatherData.coord.lon);
    
    // Save to user search history if authenticated
    if (req.userId) {
      await User.findByIdAndUpdate(req.userId, {
        $push: {
          searchHistory: {
            city: weatherData.name,
            country: weatherData.sys.country,
            timestamp: new Date()
          }
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        city: weatherData.name,
        country: weatherData.sys.country,
        temperature: weatherData.main.temp,
        feelsLike: weatherData.main.feels_like,
        humidity: weatherData.main.humidity,
        pressure: weatherData.main.pressure,
        windSpeed: weatherData.wind.speed,
        windDeg: weatherData.wind.deg,
        description: weatherData.weather[0].description,
        icon: weatherData.weather[0].icon,
        sunrise: weatherData.sys.sunrise,
        sunset: weatherData.sys.sunset,
        visibility: weatherData.visibility,
        clouds: weatherData.clouds.all,
        airQuality: airQuality ? {
          aqi: airQuality.list[0].main.aqi,
          components: airQuality.list[0].components
        } : null
      }
    });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

exports.getForecast = async (req, res) => {
  try {
    const { city } = req.params;
    const { units = 'metric' } = req.query;
    
    const forecastData = await getForecastData(city, units);
    
    // Process forecast data (group by day)
    const dailyForecast = {};
    forecastData.list.forEach(item => {
      const date = new Date(item.dt * 1000).toLocaleDateString();
      if (!dailyForecast[date]) {
        dailyForecast[date] = {
          date: item.dt,
          tempMin: item.main.temp_min,
          tempMax: item.main.temp_max,
          humidity: item.main.humidity,
          description: item.weather[0].description,
          icon: item.weather[0].icon,
          windSpeed: item.wind.speed
        };
      } else {
        dailyForecast[date].tempMin = Math.min(dailyForecast[date].tempMin, item.main.temp_min);
        dailyForecast[date].tempMax = Math.max(dailyForecast[date].tempMax, item.main.temp_max);
      }
    });
    
    res.json({
      success: true,
      data: Object.values(dailyForecast).slice(0, 5)
    });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

exports.addToFavorites = async (req, res) => {
  try {
    const { city, country, lat, lon } = req.body;
    const userId = req.userId;
    
    const user = await User.findById(userId);
    const exists = user.favorites.some(fav => fav.city === city);
    
    if (!exists) {
      user.favorites.push({ city, country, lat, lon });
      await user.save();
    }
    
    res.json({ success: true, favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.removeFromFavorites = async (req, res) => {
  try {
    const { city } = req.params;
    const userId = req.userId;
    
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { favorites: { city } } },
      { new: true }
    );
    
    res.json({ success: true, favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({ success: true, favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};