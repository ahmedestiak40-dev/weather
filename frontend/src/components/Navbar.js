import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaHome, FaHeart, FaCog, FaSignInAlt, FaUserPlus, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar glass">
      <div className="nav-brand">
        <Link to="/">WeatherApp</Link>
      </div>
      <div className="nav-links">
        <Link to="/">
          <FaHome /> Home
        </Link>
        {token && (
          <>
            <Link to="/favorites">
              <FaHeart /> Favorites
            </Link>
            <Link to="/settings">
              <FaCog /> Settings
            </Link>
          </>
        )}
      </div>
      <div className="nav-auth">
        {token ? (
          <>
            <span className="user-name">👤 {user?.username}</span>
            <button onClick={handleLogout} className="nav-btn">
              <FaSignOutAlt /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-btn">
              <FaSignInAlt /> Login
            </Link>
            <Link to="/register" className="nav-btn">
              <FaUserPlus /> Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;