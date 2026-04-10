import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth
export const loginUser = async (email, password) => {
  const response = await api.post('/login_check', { email, password });
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

export const registerUser = async (email, password, username) => {
  const response = await api.post('/register', { email, password, username });
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem('token');
};

// Characters
export const getCharacters = async () => {
  const response = await api.get('/characters');
  return response.data;
};

export const getCharacter = async (id) => {
  const response = await api.get(`/characters/${id}`);
  return response.data;
};

export const createCharacter = async (data) => {
  const response = await api.post('/characters', data);
  return response.data;
};

export const deleteCharacter = async (id) => {
  const response = await api.delete(`/characters/${id}`);
  return response.data;
};

// Game
export const sendGameMessage = async (gameId, message) => {
  const response = await api.post(`/games/${gameId}/message`, { message });
  return response.data;
};

export const rollDice = async (gameId, diceType = 20) => {
  const response = await api.post(`/games/${gameId}/roll`, { diceType });
  return response.data;
};

export const startGame = async (characterId) => {
  const response = await api.post('/games', { characterId });
  return response.data;
};

export default api;

