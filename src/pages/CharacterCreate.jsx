import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCharacter } from '../services/api';
import './CharacterCreate.css';

const CLASSES = ['Guerrier', 'Mage', 'Voleur', 'Clerc', 'Rôdeur'];
const RACES = ['Humain', 'Elfe', 'Nain', 'Halfelin', 'Orque'];
const ABILITIES = [
  { key: 'strength', label: 'Force', icon: '💪' },
  { key: 'dexterity', label: 'Dextérité', icon: '🏃' },
  { key: 'constitution', label: 'Constitution', icon: '🛡️' },
  { key: 'intelligence', label: 'Intelligence', icon: '🧠' },
  { key: 'wisdom', label: 'Sagesse', icon: '👁️' },
  { key: 'charisma', label: 'Charisme', icon: '💬' },
];

function CharacterCreate() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    class: 'Guerrier',
    race: 'Humain',
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAbilityChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: parseInt(value) }));
  };

  const totalPoints = ABILITIES.reduce((sum, a) => sum + formData[a.key], 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await createCharacter(formData);
      navigate('/characters');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du personnage.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-page page">
      <div className="container">
        <div className="page-header">
          <h1>🧙 Créer un Personnage</h1>
          <button className="btn btn-secondary" onClick={() => navigate('/characters')}>
            ← Retour
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="create-form">
          {/* Identité */}
          <div className="form-section card">
            <h2>📜 Identité</h2>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">Prénom</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Ex: Aragorn"
                  required
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Nom</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Ex: Elessar"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="class">Classe</label>
                <select
                  id="class"
                  name="class"
                  value={formData.class}
                  onChange={handleChange}
                  disabled={loading}
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="race">Race</label>
                <select
                  id="race"
                  name="race"
                  value={formData.race}
                  onChange={handleChange}
                  disabled={loading}
                >
                  {RACES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Compétences */}
          <div className="form-section card">
            <div className="abilities-header">
              <h2>🎯 Compétences</h2>
              <span className="total-points">Total : {totalPoints} / 120</span>
            </div>
            <div className="abilities-grid">
              {ABILITIES.map(({ key, label, icon }) => (
                <div key={key} className="ability-item">
                  <div className="ability-label">
                    <span className="ability-icon">{icon}</span>
                    <span>{label}</span>
                  </div>
                  <div className="ability-control">
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={formData[key]}
                      onChange={(e) => handleAbilityChange(key, e.target.value)}
                      disabled={loading}
                      className="ability-range"
                    />
                    <span className="ability-value">{formData[key]}</span>
                  </div>
                  <div className="ability-bar">
                    <div
                      className="ability-bar-fill"
                      style={{ width: `${(formData[key] / 20) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/characters')}
              disabled={loading}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Création...' : '✨ Créer le personnage'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CharacterCreate;

