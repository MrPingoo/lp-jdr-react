import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import CharacterList from './pages/CharacterList';
import CharacterCreate from './pages/CharacterCreate';
import Game from './pages/Game';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur est authentifié
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  const PrivateRoute = ({ children }) => {
    return isAuthenticated ? children : <Navigate to="/login" />;
  };

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/characters"
            element={
                <CharacterList />
            }
          />
          <Route
            path="/character/create"
            element={
                <CharacterCreate />
            }
          />
          <Route
            path="/game/:characterId"
            element={
                <Game />
            }
          />
          <Route path="/" element={<Navigate to="/characters" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
