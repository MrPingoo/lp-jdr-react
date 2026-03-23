import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCharacter, sendGameMessage, rollDice, startGame } from '../services/api';
import './Game.css';

import imgElfe from '../assets/images/elfe.png';
import imgGnome from '../assets/images/gnome.png';
import imgHumain from '../assets/images/humain.png';
import imgNain from '../assets/images/naim.png';
import imgOrc from '../assets/images/orc.png';
import imgTiefling from '../assets/images/tiefling.png';

const RACE_IMAGES = {
  Elfe: imgElfe,
  Gnome: imgGnome,
  Humain: imgHumain,
  Nain: imgNain,
  Orc: imgOrc,
  Tiefling: imgTiefling,
};

/* ─── Compagnons fictifs (en attendant l'API) ─── */
const DEFAULT_COMPANIONS = [
  { id: 1, name: 'Elara', class: 'Clerc', race: 'Elfe', hp: 28, maxHp: 28 },
  { id: 2, name: 'Thorin', class: 'Guerrier', race: 'Nain', hp: 45, maxHp: 45 },
  { id: 3, name: 'Lyra', class: 'Voleur', race: 'Halfelin', hp: 22, maxHp: 22 },
];

function Game() {
  const { characterId } = useParams();
  const navigate = useNavigate();
  const adventureEndRef = useRef(null);

  /* ── State ── */
  const [character, setCharacter] = useState(null);
  const [gameId, setGameId] = useState(null);
  const [hp, setHp] = useState(100);
  const [maxHp, setMaxHp] = useState(100);
  const [xp, setXp] = useState(0);
  const [xpToLevel] = useState(100);
  const [companions, setCompanions] = useState(DEFAULT_COMPANIONS);
  const [adventureLog, setAdventureLog] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [diceResult, setDiceResult] = useState(null);
  const [showDice, setShowDice] = useState(false);

  /* ── Chargement initial ── */
  useEffect(() => {
    initGame();
  }, [characterId]);

  const initGame = async () => {
    try {
      // Charger le personnage
      const charData = await getCharacter(characterId);
      setCharacter(charData);

      // Calculer les HP en fonction de la constitution
      const baseHp = 50 + (charData.constitution || 10) * 5;
      setHp(baseHp);
      setMaxHp(baseHp);

      // Démarrer la partie
      try {
        const gameData = await startGame(characterId);
        setGameId(gameData.id);
        if (gameData.introduction) {
          setAdventureLog([{ type: 'narration', text: gameData.introduction }]);
        } else {
          setAdventureLog([{
            type: 'narration',
            text: `Bienvenue, ${charData.firstName} ${charData.lastName} ! Vous êtes un(e) ${charData.class} ${charData.race}. Votre aventure commence aux portes d'un donjon ancien et mystérieux. Les murs de pierre suintent d'humidité, et une odeur de soufre flotte dans l'air. Devant vous, un couloir sombre s'enfonce dans les profondeurs de la terre. Que faites-vous ?`,
          }]);
        }
      } catch {
        // Si l'API de jeu n'est pas encore prête, on simule
        setGameId('local');
        setAdventureLog([{
          type: 'narration',
          text: `Bienvenue, ${charData.firstName} ${charData.lastName} ! Vous êtes un(e) ${charData.class} ${charData.race}. Votre aventure commence aux portes d'un donjon ancien et mystérieux. Les murs de pierre suintent d'humidité, et une odeur de soufre flotte dans l'air. Devant vous, un couloir sombre s'enfonce dans les profondeurs de la terre. Que faites-vous ?`,
        }]);
      }
    } catch {
      // Si le personnage n'est pas trouvable, utiliser des données de démo
      const demo = {
        id: characterId,
        firstName: 'Héros',
        lastName: 'Inconnu',
        class: 'Guerrier',
        race: 'Humain',
        strength: 14, dexterity: 12, constitution: 13,
        intelligence: 10, wisdom: 11, charisma: 8,
      };
      setCharacter(demo);
      setHp(115);
      setMaxHp(115);
      setGameId('local');
      setAdventureLog([{
        type: 'narration',
        text: `Bienvenue, ${demo.firstName} ! Votre aventure commence aux portes d'un donjon ancien. Un couloir sombre s'enfonce dans les profondeurs. Que faites-vous ?`,
      }]);
    } finally {
      setLoading(false);
    }
  };

  /* ── Auto-scroll aventure ── */
  useEffect(() => {
    adventureEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [adventureLog]);

  /* ── Lancer le dé 20 ── */
  const handleRollDice = async () => {
    setShowDice(true);
    setDiceResult(null);

    // Animation de lancer
    let count = 0;
    const interval = setInterval(() => {
      setDiceResult(Math.floor(Math.random() * 20) + 1);
      count++;
      if (count > 10) {
        clearInterval(interval);
        const finalResult = Math.floor(Math.random() * 20) + 1;
        setDiceResult(finalResult);

        // Ajouter au log
        let resultText = '';
        if (finalResult === 20) resultText = 'CRITIQUE ! 🎉';
        else if (finalResult === 1) resultText = 'Échec critique... 💀';
        else if (finalResult >= 15) resultText = 'Excellent !';
        else if (finalResult >= 10) resultText = 'Correct.';
        else resultText = 'Pas terrible...';

        setAdventureLog((prev) => [
          ...prev,
          { type: 'dice', text: `🎲 Lancer de dé : ${finalResult} — ${resultText}` },
        ]);

        // Tenter d'envoyer au serveur aussi
        if (gameId && gameId !== 'local') {
          rollDice(gameId, 20).catch(() => {});
        }

        setTimeout(() => setShowDice(false), 2000);
      }
    }, 80);
  };

  /* ── Envoyer un message / dialoguer avec l'IA ── */
  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const userMsg = message.trim();
    setMessage('');
    setAdventureLog((prev) => [...prev, { type: 'player', text: userMsg }]);
    setSending(true);

    try {
      if (gameId && gameId !== 'local') {
        const response = await sendGameMessage(gameId, userMsg);
        setAdventureLog((prev) => [
          ...prev,
          { type: 'narration', text: response.message || response.text || response.content },
        ]);
        // Mise à jour des stats si fournies
        if (response.hp !== undefined) setHp(response.hp);
        if (response.xp !== undefined) setXp(response.xp);
        if (response.companions) setCompanions(response.companions);
      } else {
        // Simulation locale
        await new Promise((r) => setTimeout(r, 1500));
        const simulated = simulateAIResponse(userMsg, character);
        setAdventureLog((prev) => [...prev, { type: 'narration', text: simulated }]);
        // Simuler gain d'XP
        setXp((prev) => Math.min(prev + 10, xpToLevel));
      }
    } catch {
      setAdventureLog((prev) => [
        ...prev,
        { type: 'error', text: "Le maître du donjon ne répond pas... Réessayez." },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (loading) {
    return (
      <div className="game-loading">
        <div className="dice-animation">🎲</div>
        <p>Préparation de l'aventure...</p>
      </div>
    );
  }

  return (
    <div className="game-page">
      {/* ── Panneau gauche (1/3) ── */}
      <aside className="game-sidebar">
        {/* Personnage */}
        <div className="sidebar-section character-info">
          <button className="btn-back" onClick={() => navigate('/characters')} title="Retour">
            ← Quitter
          </button>
          <div className="char-identity">
            <div className="char-name-row">
              <h2>{character?.firstName} {character?.lastName}</h2>
              {RACE_IMAGES[character?.race] && (
                <img
                  src={RACE_IMAGES[character?.race]}
                  alt={character?.race}
                  className="char-race-picto"
                />
              )}
            </div>
            <div className="char-tags">
              <span className="tag tag-class">{character?.class}</span>
              <span className="tag tag-race">{character?.race}</span>
            </div>
          </div>

          {/* Barre de vie */}
          <div className="bar-group">
            <div className="bar-label">
              <span>❤️ Points de vie</span>
              <span>{hp} / {maxHp}</span>
            </div>
            <div className="progress-bar progress-bar-hp">
              <div
                className="progress-bar-fill"
                style={{ width: `${(hp / maxHp) * 100}%` }}
              >
                {Math.round((hp / maxHp) * 100)}%
              </div>
            </div>
          </div>

          {/* Barre d'expérience */}
          <div className="bar-group">
            <div className="bar-label">
              <span>⭐ Expérience</span>
              <span>{xp} / {xpToLevel}</span>
            </div>
            <div className="progress-bar progress-bar-xp">
              <div
                className="progress-bar-fill"
                style={{ width: `${(xp / xpToLevel) * 100}%` }}
              >
                {Math.round((xp / xpToLevel) * 100)}%
              </div>
            </div>
          </div>

          {/* Stats rapides */}
          <div className="char-quick-stats">
            <div className="qs"><span>FOR</span><strong>{character?.strength}</strong></div>
            <div className="qs"><span>DEX</span><strong>{character?.dexterity}</strong></div>
            <div className="qs"><span>CON</span><strong>{character?.constitution}</strong></div>
            <div className="qs"><span>INT</span><strong>{character?.intelligence}</strong></div>
            <div className="qs"><span>SAG</span><strong>{character?.wisdom}</strong></div>
            <div className="qs"><span>CHA</span><strong>{character?.charisma}</strong></div>
          </div>
        </div>

        {/* Compagnons */}
        <div className="sidebar-section companions-section">
          <h3>🤝 Compagnons d'aventure</h3>
          <div className="companions-list">
            {companions.map((comp) => (
              <div key={comp.id} className="companion-row">
                <div className="companion-info">
                  <strong>{comp.name}</strong>
                  <span>{comp.class} · {comp.race}</span>
                </div>
                <div className="companion-hp">
                  <div className="mini-bar">
                    <div
                      className="mini-bar-fill"
                      style={{ width: `${(comp.hp / comp.maxHp) * 100}%` }}
                    />
                  </div>
                  <span className="hp-text">{comp.hp}/{comp.maxHp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ── Zone principale (2/3) ── */}
      <main className="game-main">
        {/* Zone de texte d'aventure */}
        <div className="adventure-log">
          {adventureLog.map((entry, index) => (
            <div key={index} className={`log-entry log-${entry.type}`}>
              {entry.type === 'player' && <span className="log-icon">🗣️</span>}
              {entry.type === 'narration' && <span className="log-icon">📖</span>}
              {entry.type === 'dice' && <span className="log-icon">🎲</span>}
              {entry.type === 'error' && <span className="log-icon">⚠️</span>}
              <p>{entry.text}</p>
            </div>
          ))}
          {sending && (
            <div className="log-entry log-narration log-typing">
              <span className="log-icon">📖</span>
              <p>Le maître du donjon réfléchit<span className="typing-dots">...</span></p>
            </div>
          )}
          <div ref={adventureEndRef} />
        </div>

        {/* Zone de saisie */}
        <div className="game-input-area">
          <textarea
            className="game-textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Décrivez votre action ou parlez au maître du donjon..."
            disabled={sending}
            rows={3}
          />
          <div className="game-input-buttons">
            <button
              className="btn btn-dice"
              onClick={handleRollDice}
              disabled={sending || showDice}
              title="Lancer un dé 20"
            >
              🎲 Dé 20
            </button>
            <button
              className="btn btn-primary btn-send"
              onClick={handleSendMessage}
              disabled={sending || !message.trim()}
            >
              {sending ? '⏳' : '💬'} Parler
            </button>
          </div>
        </div>
      </main>

      {/* ── Overlay dé ── */}
      {showDice && (
        <div className="dice-overlay">
          <div className="dice-box">
            <div className={`dice-value ${diceResult === 20 ? 'crit' : ''} ${diceResult === 1 ? 'fail' : ''}`}>
              {diceResult || '?'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Simulation locale de réponse IA ── */
function simulateAIResponse(userMsg, character) {
  const responses = [
    `Vous avancez prudemment dans le couloir. Les torches vacillent sur les murs, projetant des ombres dansantes. Soudain, vous entendez un bruit de pas derrière vous... Un gobelin apparaît, brandissant une dague rouillée ! Que faites-vous ?`,
    `Votre ${character?.class} utilise ses compétences avec brio ! Vous découvrez un passage secret derrière une tapisserie moisie. Un escalier en colimaçon descend dans les ténèbres. L'air est plus froid ici, et vous sentez une présence magique.`,
    `Le coffre s'ouvre dans un grincement sinistre. À l'intérieur, vous trouvez une potion de soin et une carte ancienne qui semble indiquer un trésor caché dans les profondeurs du donjon. La carte est partiellement effacée par le temps.`,
    `Vous arrivez dans une grande salle éclairée par des cristaux luminescents. Au centre, un autel de pierre noire porte des inscriptions en langue ancienne. ${character?.intelligence >= 14 ? 'Grâce à votre intelligence, vous parvenez à déchiffrer les runes : elles parlent d\'un dragon endormi sous le donjon.' : 'Les inscriptions vous sont incompréhensibles. Peut-être un érudit pourrait-il les traduire.'}`,
    `Un combat éclate ! ${character?.strength >= 14 ? 'Votre force vous permet de terrasser l\'ennemi d\'un seul coup !' : 'L\'ennemi est coriace, mais vous tenez bon !'} Après l'affrontement, vous gagnez de l'expérience. Le chemin continue vers une porte massive ornée de runes ardentes.`,
    `Vous entendez des voix au loin. En vous approchant discrètement, ${character?.dexterity >= 14 ? 'votre agilité vous permet de vous cacher dans l\'ombre et d\'écouter.' : 'vous trébuchez sur une pierre, alertant les créatures !'} Un groupe de marchands itinérants discute autour d'un feu de camp. Ils semblent perdus eux aussi.`,
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

export default Game;

