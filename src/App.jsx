import React, { useState, useEffect } from 'react';
import { Sparkles, Terminal, HelpCircle, ArrowLeft, Gamepad2, ArrowRight } from 'lucide-react';
import { comparePlayersDynamic } from './utils/leaderboardUtils';
import DashboardStats from './components/DashboardStats';
import AddPlayerForm from './components/AddPlayerForm';
import PlayerForms from './components/PlayerForms';
import SimulationPanel from './components/SimulationPanel';
import LeaderboardTable from './components/LeaderboardTable';

// Dynamic configurations for all 8 game leaderboards
const GAMES_CONFIG = {
  chess: {
    id: "chess",
    name: "Chess",
    icon: "♟️",
    banner: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
    primaryMetric: {
      name: "Elo Rating",
      min: 100,
      max: 3500,
      placeholder: "e.g. 2850",
      step: 1
    },
    secondaryMetric: {
      name: "Win Rate (%)",
      min: 0,
      max: 100,
      placeholder: "e.g. 64.5",
      step: 0.1,
      format: (val) => `${val}%`,
      compare: (a, b) => b - a // Higher is better
    },
    initialPlayers: [
      { id: 101, name: "MagnusC", score: 2882, secondary: 72.4 },
      { id: 102, name: "HikaruN", score: 2875, secondary: 68.1 },
      { id: 104, name: "PraggR", score: 2780, secondary: 58.2 },
      { id: 103, name: "DingL", score: 2780, secondary: 55.4 },
      { id: 105, name: "GukeshD", score: 2780, secondary: 58.2 },
    ]
  },
  pubg: {
    id: "pubg",
    name: "PUBG Mobile",
    icon: "🪂",
    banner: "linear-gradient(135deg, #f59e0b 0%, #b45309 100%)",
    primaryMetric: {
      name: "Rank Points",
      min: 0,
      max: 6000,
      placeholder: "e.g. 4200",
      step: 1
    },
    secondaryMetric: {
      name: "Wins",
      min: 0,
      max: 1000,
      placeholder: "e.g. 150",
      step: 1,
      format: (val) => `${val} Wins`,
      compare: (a, b) => b - a // Higher is better
    },
    tertiaryMetric: {
      name: "Kills",
      min: 0,
      max: 20000,
      placeholder: "e.g. 3500",
      step: 1,
      format: (val) => `${val} Kills`,
      compare: (a, b) => b - a // Higher is better
    },
    initialPlayers: [
      { id: 501, name: "Athena_Gaming", score: 5400, secondary: 180, tertiary: 4200 },
      { id: 502, name: "Levinho", score: 5350, secondary: 165, tertiary: 4800 },
      { id: 504, name: "Coffeenut", score: 5200, secondary: 140, tertiary: 3500 },
      { id: 503, name: "BTR_Zuxxy", score: 5200, secondary: 155, tertiary: 3900 }, // Same score, higher wins -> Ranks 3rd
      { id: 505, name: "RRQ_D2E", score: 5200, secondary: 140, tertiary: 3200 }, // Same score, same wins, lower kills -> Ranks 5th
    ]
  },
  bgmi: {
    id: "bgmi",
    name: "BGMI",
    icon: "⚔️",
    banner: "linear-gradient(135deg, #d97706 0%, #92400e 100%)",
    primaryMetric: {
      name: "Tier Points",
      min: 0,
      max: 6000,
      placeholder: "e.g. 5100",
      step: 1
    },
    secondaryMetric: {
      name: "Survival Time (min)",
      min: 0,
      max: 100000,
      placeholder: "e.g. 2400",
      step: 1,
      format: (val) => `${val} min`,
      compare: (a, b) => b - a // Higher survival time is better
    },
    initialPlayers: [
      { id: 601, name: "JONATHAN", score: 5600, secondary: 4500 },
      { id: 602, name: "Mortal", score: 5450, secondary: 4800 },
      { id: 603, name: "ScoutOP", score: 5300, secondary: 3900 },
      { id: 604, name: "PayalGaming", score: 5100, secondary: 3200 },
      { id: 605, name: "Mavi", score: 5100, secondary: 3500 }, // Same score, higher survival time -> Ranks 4th
    ]
  },
  freefire: {
    id: "freefire",
    name: "Free Fire",
    icon: "🔥",
    banner: "linear-gradient(135deg, #ea580c 0%, #9a3412 100%)",
    primaryMetric: {
      name: "Rank Points",
      min: 0,
      max: 8000,
      placeholder: "e.g. 5200",
      step: 1
    },
    secondaryMetric: {
      name: "Booyahs",
      min: 0,
      max: 1000,
      placeholder: "e.g. 180",
      step: 1,
      format: (val) => `${val} Booyahs`,
      compare: (a, b) => b - a // Higher wins is better
    },
    tertiaryMetric: {
      name: "Kills",
      min: 0,
      max: 30000,
      placeholder: "e.g. 8500",
      step: 1,
      format: (val) => `${val} Kills`,
      compare: (a, b) => b - a // Higher kills is better
    },
    initialPlayers: [
      { id: 901, name: "Nobru", score: 6200, secondary: 210, tertiary: 8900 },
      { id: 902, name: "TheDon", score: 6150, secondary: 195, tertiary: 9200 },
      { id: 903, name: "M8N", score: 5800, secondary: 180, tertiary: 8500 }, // Same score, higher Booyahs -> Ranks 3rd
      { id: 904, name: "Azoz", score: 5800, secondary: 150, tertiary: 7100 }, // Same score, same Booyahs -> Ranks 4th (tie-breaker: lower ID wins, ID 904 < 905)
      { id: 905, name: "Vincenzo", score: 5800, secondary: 150, tertiary: 6500 }, // Same score, same Booyahs -> Ranks 5th (tie-breaker: lower ID wins)
    ]
  },
  fifa: {
    id: "fifa",
    name: "FIFA",
    icon: "⚽",
    banner: "linear-gradient(135deg, #059669 0%, #064e3b 100%)",
    primaryMetric: {
      name: "Match Points",
      min: 0,
      max: 3000,
      placeholder: "e.g. 2100",
      step: 1
    },
    secondaryMetric: {
      name: "Goals Scored",
      min: 0,
      max: 10000,
      placeholder: "e.g. 850",
      step: 1,
      format: (val) => `${val} Goals`,
      compare: (a, b) => b - a // Higher goals comes first
    },
    initialPlayers: [
      { id: 701, name: "Tekkz", score: 2650, secondary: 920 },
      { id: 702, name: "Nicolas99fc", score: 2540, secondary: 780 },
      { id: 703, name: "MoAuba", score: 2300, secondary: 840 },
      { id: 704, name: "F2_Phzin", score: 2300, secondary: 810 }, // Same points, lower goals -> Ranks 4th
      { id: 705, name: "Msdossary", score: 2280, secondary: 950 },
    ]
  },
  clash_royale: {
    id: "clash_royale",
    name: "Clash Royale",
    icon: "👑",
    banner: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
    primaryMetric: {
      name: "Trophies",
      min: 0,
      max: 10000,
      placeholder: "e.g. 7500",
      step: 1
    },
    secondaryMetric: {
      name: "Wins",
      min: 0,
      max: 100000,
      placeholder: "e.g. 15400",
      step: 1,
      format: (val) => `${val.toLocaleString()} W`,
      compare: (a, b) => b - a // Higher is better
    },
    initialPlayers: [
      { id: 301, name: "MohamedLight", score: 9200, secondary: 25400 },
      { id: 302, name: "Mugi", score: 9150, secondary: 23100 },
      { id: 303, name: "MortarGuy", score: 8800, secondary: 18900 },
      { id: 304, name: "GemsMaster", score: 8800, secondary: 15400 },
      { id: 305, name: "Anaban", score: 8750, secondary: 31200 },
    ]
  },
  clash_of_clans: {
    id: "clash_of_clans",
    name: "Clash of Clans",
    icon: "🏰",
    banner: "linear-gradient(135deg, #8b5cf6 0%, #5b21b6 100%)",
    primaryMetric: {
      name: "Trophies",
      min: 0,
      max: 6000,
      placeholder: "e.g. 5200",
      step: 1
    },
    secondaryMetric: {
      name: "Stars Earned",
      min: 0,
      max: 5000,
      placeholder: "e.g. 1200",
      step: 1,
      format: (val) => `${val} Stars`,
      compare: (a, b) => b - a // Higher stars is better
    },
    initialPlayers: [
      { id: 801, name: "Klaus", score: 5850, secondary: 1420 },
      { id: 802, name: "Synthe", score: 5720, secondary: 1350 },
      { id: 803, name: "CarbonFin", score: 5500, secondary: 1100 },
      { id: 804, name: "Jojo23", score: 5400, secondary: 950 },
      { id: 805, name: "Clashy_Bob", score: 5400, secondary: 980 }, // Same trophies, higher stars -> Ranks 4th
    ]
  },
  cod: {
    id: "cod",
    name: "Call of Duty",
    icon: "🎖️",
    banner: "linear-gradient(135deg, #1c1917 0%, #44403c 100%)",
    primaryMetric: {
      name: "XP Score",
      min: 0,
      max: 2000000,
      placeholder: "e.g. 125000",
      step: 1
    },
    secondaryMetric: {
      name: "Kills",
      min: 0,
      max: 100000,
      placeholder: "e.g. 5420",
      step: 1,
      format: (val) => `${val.toLocaleString()} Kills`,
      compare: (a, b) => b - a // Higher is better
    },
    tertiaryMetric: {
      name: "Win Rate (%)",
      min: 0,
      max: 100,
      placeholder: "e.g. 58.4",
      step: 0.1,
      format: (val) => `${val}%`,
      compare: (a, b) => b - a // Higher is better
    },
    initialPlayers: [
      { id: 402, name: "Crimsix", score: 852000, secondary: 48100, tertiary: 61.8 },
      { id: 401, name: "Scump", score: 840000, secondary: 45200, tertiary: 64.2 },
      { id: 405, name: "Simp", score: 810000, secondary: 43500, tertiary: 63.8 },
      { id: 404, name: "Shotzzy", score: 795000, secondary: 41200, tertiary: 60.1 },
      { id: 403, name: "Clayster", score: 795000, secondary: 41200, tertiary: 59.5 }, // Same XP & Kills, higher Win Rate -> Clayster ranks below Shotzzy
    ]
  }
};

export default function App() {
  const [selectedGame, setSelectedGame] = useState(null);
  const [players, setPlayers] = useState([]);

  const gameConfig = selectedGame ? GAMES_CONFIG[selectedGame] : null;

  // Initialize rankings when a game is selected
  useEffect(() => {
    if (gameConfig) {
      sortAndSetPlayers(gameConfig.initialPlayers);
    } else {
      setPlayers([]);
    }
  }, [selectedGame]);

  const sortAndSetPlayers = (playerList) => {
    if (!gameConfig) return;
    const sorted = [...playerList].sort((a, b) => comparePlayersDynamic(a, b, gameConfig));
    setPlayers(sorted);
  };

  const handleAddPlayer = (id, name, score, secondary, tertiary) => {
    const newPlayer = { id, name, score, secondary, tertiary };
    sortAndSetPlayers([...players, newPlayer]);
  };

  const handleUpdatePlayer = (id, score, secondary, tertiary) => {
    const updatedList = players.map(p => {
      if (p.id === id) {
        return { ...p, score, secondary, tertiary };
      }
      return p;
    });
    sortAndSetPlayers(updatedList);
  };

  const handleRemovePlayer = (id) => {
    const updatedList = players.filter(p => p.id !== id);
    sortAndSetPlayers(updatedList);
  };

  const handleSeedMockData = () => {
    if (gameConfig) {
      sortAndSetPlayers(gameConfig.initialPlayers);
    }
  };

  const handleExportJSON = () => {
    if (!gameConfig) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(players, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${gameConfig.id}_leaderboard_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Game Selection View
  if (!selectedGame) {
    return (
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '3.5rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '3rem',
        alignItems: 'center'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.75rem', animation: 'fadeIn 0.5s ease-out' }}>
          <h1 className="text-gradient text-glow" style={{
            fontFamily: 'var(--font-display)',
            fontSize: '3rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem'
          }}>
            <Gamepad2 size={38} style={{ color: 'var(--accent-primary)' }} />
           Live Gaming Score Ranking Platform
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
            Select a game to load its live leaderboard. Each game features dynamic telemetry updates, custom rule comparators, and performance statistics.
          </p>
        </div>

        {/* Dropdown */}
        <div className="glass-card animate-fade-in" style={{
          padding: '1.25rem 2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          width: '100%',
          maxWidth: '500px',
          animationDelay: '100ms'
        }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
            Quick Select:
          </label>
          <select
            onChange={(e) => { if (e.target.value) setSelectedGame(e.target.value); }}
            className="input-field"
            style={{ flex: 1 }}
            defaultValue=""
          >
            <option value="" disabled>-- Choose a Game --</option>
            {Object.values(GAMES_CONFIG).map(game => (
              <option key={game.id} value={game.id}>
                {game.icon} {game.name}
              </option>
            ))}
          </select>
        </div>

        {/* Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.5rem',
          width: '100%',
          animation: 'fadeIn 0.6s ease-out'
        }}>
          {Object.values(GAMES_CONFIG).map((game, idx) => (
            <div
              key={game.id}
              onClick={() => setSelectedGame(game.id)}
              className="glass-card animate-fade-in"
              style={{
                cursor: 'pointer',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                animationDelay: `${idx * 100}ms`,
                position: 'relative'
              }}
            >
              <div style={{
                background: game.banner,
                height: '70px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem',
                borderBottom: '1px solid var(--border-color)'
              }}>
                {game.icon}
              </div>

              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.75rem' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                  {game.name}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <div>🏆 Primary: <strong>{game.primaryMetric.name}</strong></div>
                  <div>⚙️ Secondary: <strong>{game.secondaryMetric.name}</strong></div>
                  {game.tertiaryMetric && (
                    <div>🎖️ Tertiary: <strong>{game.tertiaryMetric.name}</strong></div>
                  )}
                </div>

                <div style={{
                  marginTop: 'auto',
                  paddingTop: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  color: 'var(--accent-primary)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}>
                  Enter Board <ArrowRight size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Dashboard View
  return (
    <div style={{
      maxWidth: '1280px',
      margin: '0 auto',
      padding: '2rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '2.5rem'
    }}>
      {/* Header */}
      <header className="animate-fade-in" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button
            onClick={() => setSelectedGame(null)}
            className="btn btn-secondary"
            style={{ padding: '0.625rem 0.85rem' }}
            title="Back to portal select screen"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <h1 className="text-gradient" style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.25rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span style={{ fontSize: '2.25rem' }}>{gameConfig.icon}</span>
              {gameConfig.name} Leaderboard
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '650px', lineHeight: 1.4 }}>
              Fully dynamic standings tracking score metrics and custom game telemetry in real-time.
            </p>
          </div>
        </div>

        {/* Game SwitcherDropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', padding: '0.5rem 0.85rem', borderRadius: 'var(--radius-md)' }}>
            <Terminal size={14} style={{ color: 'var(--accent-primary)' }} />
            <select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)',
                fontSize: '0.85rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {Object.values(GAMES_CONFIG).map(game => (
                <option key={game.id} value={game.id}>
                  Switch to: {game.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <DashboardStats players={players} gameConfig={gameConfig} />

      {/* Board Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: '2rem'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          gap: '2rem'
        }}>
          {/* Left Column */}
          <div className="left-column" style={{
            gridColumn: 'span 12',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
          }}>
            <style dangerouslySetInnerHTML={{
              __html: `
              @media (min-width: 992px) {
                .left-column { grid-column: span 5 !important; }
                .right-column { grid-column: span 7 !important; }
              }
            `}} />

            <AddPlayerForm
              players={players}
              onAddPlayer={handleAddPlayer}
              gameConfig={gameConfig}
            />

            <PlayerForms
              players={players}
              onUpdatePlayer={handleUpdatePlayer}
              onRemovePlayer={handleRemovePlayer}
              gameConfig={gameConfig}
            />


          </div>

          {/* Right Column */}
          <div className="right-column" style={{ gridColumn: 'span 12' }}>
            <LeaderboardTable
              players={players}
              onExportJSON={handleExportJSON}
              gameConfig={gameConfig}
            />
          </div>
        </div>
      </div>

      {/* Rules Footer */}
      <footer className="glass-card animate-fade-in" style={{
        padding: '1.5rem',
        marginTop: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        fontSize: '0.85rem',
        color: 'var(--text-secondary)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          <HelpCircle size={16} style={{ color: 'var(--accent-primary)' }} />
          Dynamic Sorting & Tie-Breaker Logic ({gameConfig.name})
        </div>
        <p style={{ lineHeight: 1.5 }}>
          This leaderboard uses a multi-tier comparator engine mirroring your original Java configuration:
        </p>
        <ol style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.375rem', lineHeight: 1.5 }}>
          <li>
            <strong style={{ color: 'var(--success)' }}>1. {gameConfig.primaryMetric.name} (Descending):</strong> Competitors are ranked primarily by score.
          </li>
          <li>
            <strong style={{ color: 'var(--info)' }}>2. {gameConfig.secondaryMetric.name} Tie-Breaker:</strong> If scores are equal, the system falls back to {gameConfig.secondaryMetric.name.toLowerCase()} comparison.
          </li>
          {gameConfig.tertiaryMetric && (
            <li>
              <strong style={{ color: 'var(--accent-secondary)' }}>3. {gameConfig.tertiaryMetric.name} Tie-Breaker:</strong> If both primary and secondary metrics match, the system compares {gameConfig.tertiaryMetric.name.toLowerCase()} values.
            </li>
          )}
          <li>
            <strong style={{ color: 'rgba(255, 255, 255, 0.4)' }}>{gameConfig.tertiaryMetric ? "4" : "3"}. Player ID (Ascending):</strong> Final fallback tie-breaker awards the higher rank to the smaller registration ID.
          </li>
        </ol>
      </footer>
    </div>
  );
}
