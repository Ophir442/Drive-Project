import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Login from './Login';
import Register from './Register';
import Home from './Home';

// Contexts
export const ThemeContext = createContext();
export const AuthContext = createContext();

function App() {
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState(null); // Stores current logged-in user info

  const toggleTheme = () => {
    setTheme((curr) => (curr === 'light' ? 'dark' : 'light'));
  };

  // Check for token on load
  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const displayName = localStorage.getItem('displayName');
    const profilePic = localStorage.getItem('profilePic');
    if (token && username) {
      // Restore all user details
      setUser({ 
          username, 
          displayName: displayName || username, // Fallback to username if name is missing
          profilePic 
      });
    }
    
    // Apply theme to body
    document.body.className = theme === 'light' ? 'bg-light text-dark' : 'bg-dark text-white';
  }, [theme]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <div className={theme === 'light' ? 'bg-light min-vh-100' : 'bg-dark text-white min-vh-100'}>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route 
                path="/" 
                element={user ? <Home /> : <Navigate to="/login" />} 
              />
            </Routes>
          </Router>
        </div>
      </ThemeContext.Provider>
    </AuthContext.Provider>
  );
}

export default App;