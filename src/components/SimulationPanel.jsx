import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, RefreshCw, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { formatMetricValue } from '../utils/leaderboardUtils';

const FIRST_NAMES = ["Alpha", "Beta", "Sigma", "Raptor", "Apex", "Nova", "Shadow", "Gamer", "Sniper", "Vortex", "Slayer", "Phantom", "Legend", "Ghost", "Phoenix", "Blaze"];
const LAST_INITIALS = ["X", "Y", "Z", "Gaming", "Pro", "Ultra", "YT", "GG", "OP", "HQ"];

export default function SimulationPanel({ players, onAddPlayer, onUpdatePlayer, onSeedMockData, gameConfig }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [events, setEvents] = useState([]);
  const intervalRef = useRef(null);

  // Clear logs when gameConfig changes
  useEffect(() => {
    stopSimulation();
    setEvents([]);
  }, [gameConfig]);

  useEffect(() => {
    if (events.length > 5) {
      setEvents(prev => prev.slice(0, 5));
    }
  }, [events]);

  useEffect(() => {
    return () => stopSimulation();
  }, []);

  if (!gameConfig) return null;

  const addEventLog = (text) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setEvents(prev => [{ time, text }, ...prev]);
  };

  const startSimulation = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    addEventLog(`Telemetry active for ${gameConfig.name}.`);

    intervalRef.current = setInterval(() => {
      const roll = Math.random();

      if (roll > 0.35 && players.length > 0) {
        // Update random player
        const randIdx = Math.floor(Math.random() * players.length);
        const player = players[randIdx];

        // Primary metric increment
        const pMetric = gameConfig.primaryMetric;
        const primaryIncrease = Math.floor(Math.random() * (pMetric.max - pMetric.min > 1000 ? 500 : 80)) + 5;
        const newScore = Math.min(pMetric.max, player.score + primaryIncrease);

        // Secondary metric increment
        const sMetric = gameConfig.secondaryMetric;
        let secondaryChange = 0;
        if (sMetric.step < 1) {
          secondaryChange = parseFloat((Math.random() * (sMetric.step * 15)).toFixed(sMetric.step === 0.01 ? 2 : 1));
        } else {
          secondaryChange = Math.floor(Math.random() * 5) + 1;
        }
        const sDirection = Math.random() > 0.3 ? 1 : -1;
        const newSecondary = parseFloat(
          Math.max(sMetric.min, Math.min(sMetric.max, player.secondary + (secondaryChange * sDirection)))
          .toFixed(sMetric.step === 0.01 ? 2 : 1)
        );

        // Tertiary metric increment (if exists)
        let newTertiary = undefined;
        if (gameConfig.tertiaryMetric) {
          const tMetric = gameConfig.tertiaryMetric;
          let tertiaryChange = 0;
          if (tMetric.step < 1) {
            tertiaryChange = parseFloat((Math.random() * (tMetric.step * 15)).toFixed(tMetric.step === 0.01 ? 2 : 1));
          } else {
            tertiaryChange = Math.floor(Math.random() * 15) + 1;
          }
          const tDirection = Math.random() > 0.3 ? 1 : -1;
          newTertiary = parseFloat(
            Math.max(tMetric.min, Math.min(tMetric.max, (player.tertiary || 0) + (tertiaryChange * tDirection)))
            .toFixed(tMetric.step === 0.01 ? 2 : 1)
          );
        }

        onUpdatePlayer(player.id, newScore, newSecondary, newTertiary);
        
        let logMsg = `🎮 ${player.name} updated: ${pMetric.name} +${primaryIncrease} (Now: ${newScore}), ${sMetric.name}: ${formatMetricValue(newSecondary, sMetric)}`;
        if (newTertiary !== undefined) {
          logMsg += `, ${gameConfig.tertiaryMetric.name}: ${formatMetricValue(newTertiary, gameConfig.tertiaryMetric)}`;
        }
        addEventLog(logMsg);
        
        // Confetti if they overtake #1
        if (randIdx !== 0 && newScore > players[0].score) {
          addEventLog(`🏆 LEADERSHIP CHANGE: ${player.name} takes 1st place!`);
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#6366f1', '#a855f7', '#10b981']
          });
        }
      } else {
        // Add new player
        const randId = Math.floor(Math.random() * 900) + 100;
        if (players.some(p => p.id === randId)) return;

        const randName = `${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]}_${LAST_INITIALS[Math.floor(Math.random() * LAST_INITIALS.length)]}`;
        
        // Generate within min/max
        const pMetric = gameConfig.primaryMetric;
        const sMetric = gameConfig.secondaryMetric;
        
        const randPrimary = Math.floor(Math.random() * (pMetric.max - pMetric.min) * 0.4) + pMetric.min + Math.floor((pMetric.max - pMetric.min) * 0.3);
        const randSecondary = parseFloat(
          (Math.random() * (sMetric.max - sMetric.min) * 0.5 + sMetric.min + (sMetric.max - sMetric.min) * 0.3)
          .toFixed(sMetric.step === 0.01 ? 2 : 1)
        );

        let randTertiary = undefined;
        if (gameConfig.tertiaryMetric) {
          const tMetric = gameConfig.tertiaryMetric;
          randTertiary = parseFloat(
            (Math.random() * (tMetric.max - tMetric.min) * 0.5 + tMetric.min + (tMetric.max - tMetric.min) * 0.3)
            .toFixed(tMetric.step === 0.01 ? 2 : 1)
          );
        }

        onAddPlayer(randId, randName, randPrimary, randSecondary, randTertiary);
        addEventLog(`👤 New competitor joined: ${randName} (ID: ${randId}, ${pMetric.name}: ${randPrimary})`);
      }
    }, 2000);
  };

  const stopSimulation = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleToggle = () => {
    if (isPlaying) {
      stopSimulation();
      addEventLog("Simulation paused.");
    } else {
      startSimulation();
    }
  };

  const triggerReset = () => {
    stopSimulation();
    onSeedMockData();
    setEvents([]);
    addEventLog(`Reset and seeded default ${gameConfig.name} standings.`);
  };

  return (
    <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
          <Zap size={18} className="text-glow" style={{ color: isPlaying ? 'var(--success)' : 'var(--accent-primary)' }} />
          Live Telemetry Simulator
        </h3>
        {isPlaying && (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            fontSize: '0.75rem',
            color: 'var(--success)',
            fontWeight: 600,
            background: 'rgba(16, 185, 129, 0.1)',
            padding: '0.25rem 0.625rem',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--success)',
              boxShadow: '0 0 8px var(--success)',
              display: 'inline-block',
              animation: 'pulse-glow 1.5s infinite'
            }} />
            LIVE
          </span>
        )}
      </div>

      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
        Simulate matches for {gameConfig.name} by generating scoring streams and registering participants.
      </p>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
        <button
          onClick={handleToggle}
          className="btn btn-primary"
          style={{
            flex: 2,
            background: isPlaying ? 'rgba(239, 68, 68, 0.15)' : 'var(--accent-gradient)',
            border: isPlaying ? '1px solid rgba(239, 68, 68, 0.4)' : 'none',
            color: isPlaying ? '#f87171' : 'white',
            boxShadow: isPlaying ? 'none' : '0 4px 12px rgba(99, 102, 241, 0.25)'
          }}
        >
          {isPlaying ? (
            <>
              <Square size={16} fill="#f87171" /> Stop Telemetry
            </>
          ) : (
            <>
              <Play size={16} fill="white" /> Start Telemetry
            </>
          )}
        </button>

        <button
          onClick={triggerReset}
          className="btn btn-secondary"
          title="Reset and seed default rankings"
          style={{ flex: 1 }}
        >
          <RefreshCw size={16} /> Seed
        </button>
      </div>

      {/* Logs */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Real-Time Log Feed
        </div>
        <div style={{
          flex: 1,
          background: 'rgba(0, 0, 0, 0.25)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '0.75rem',
          fontFamily: 'monospace',
          fontSize: '0.75rem',
          maxHeight: '135px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.375rem'
        }}>
          {events.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: 'auto' }}>
              Simulator idle. Click "Start Telemetry" to stream logs.
            </div>
          ) : (
            events.map((evt, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', animation: 'fadeIn 0.2s ease-out' }}>
                <span style={{ color: 'var(--accent-primary)' }}>[{evt.time}]</span>
                <span style={{ color: 'var(--text-secondary)' }}>{evt.text}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
