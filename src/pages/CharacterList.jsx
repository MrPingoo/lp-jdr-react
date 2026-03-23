import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCharacters, deleteCharacter, logoutUser } from '../services/api';
import './CharacterList.css';

const CLASS_ICONS = {
  Guerrier: '⚔️',
  Mage: '🧙',
  Voleur: '🗡️',
  Clerc: '✝️',
  Rôdeur: '🏹',
};

const RACE_ICONS = {
  Humain: '👤',
  Elfe: '🧝',
  Nain: '⛏️',
  Halfelin: '🍀',
  Orque: '👹',
};

function CharacterList() {
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      const data = await getCharacters();
      setCharacters(Array.isArray(data) ? data : []);
    } catch {
      setError('Erreur lors du chargement des personnages.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce personnage définitivement ?')) return;
    try {
      await deleteCharacter(id);
      setCharacters((prev) => prev.filter((c) => c.id !== id));
    } catch {
      setError('Erreur lors de la suppression.');
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="page container" style={{ textAlign: 'center', paddingTop: '100px' }}>
        <div className="auth-logo">⏳</div>
        <p>Chargement de vos personnages...</p>
      </div>
    );
  }

  return (
    <div className="characters-page page">
      <div className="container">
        <div className="page-header">
          <h1>⚔️ Mes Personnages</h1>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={() => navigate('/character/create')}>
              + Nouveau personnage
            </button>
            <button className="btn btn-danger" onClick={handleLogout}>
              Déconnexion
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {characters.length === 0 ? (
          <div className="empty-state card">
            <div style={{ fontSize: '4em' }}>🏰</div>
            <h2>Aucun aventurier</h2>
            <p>Créez votre premier personnage pour commencer l'aventure !</p>
            <button className="btn btn-primary" onClick={() => navigate('/character/create')}>
              Créer un personnage
            </button>
          </div>
        ) : (
          <div className="characters-grid">
            {characters.map((char) => (
              <div key={char.id} className="character-card card">
                <div className="char-card-header">
                  <h2>{char.firstName} {char.lastName}</h2>
                  <div className="char-badges">
                    <span className="badge badge-class">
                      {CLASS_ICONS[char.class] || '⚔️'} {char.class}
                    </span>
                    <span className="badge badge-race">
                      {RACE_ICONS[char.race] || '👤'} {char.race}
                    </span>
                  </div>
                </div>

                <div className="char-stats-mini">
                  <div className="stat-mini"><span>FOR</span><strong>{char.strength}</strong></div>
                  <div className="stat-mini"><span>DEX</span><strong>{char.dexterity}</strong></div>
                  <div className="stat-mini"><span>CON</span><strong>{char.constitution}</strong></div>
                  <div className="stat-mini"><span>INT</span><strong>{char.intelligence}</strong></div>
                  <div className="stat-mini"><span>SAG</span><strong>{char.wisdom}</strong></div>
                  <div className="stat-mini"><span>CHA</span><strong>{char.charisma}</strong></div>
                </div>

                <div className="char-card-actions">
                  <button className="btn btn-success" onClick={() => navigate(`/game/${char.id}`)}>
                    🎮 Jouer
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDelete(char.id)}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CharacterList;

