import React, { useState, useEffect } from 'react';
import { UserMinus, UserCheck, AlertCircle } from 'lucide-react';

export default function PlayerForms({ players, onUpdatePlayer, onRemovePlayer, gameConfig }) {
  const [activeTab, setActiveTab] = useState('update'); // 'update', 'remove'
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const [id, setId] = useState('');
  const [score, setScore] = useState('');
  const [secondary, setSecondary] = useState('');
  const [tertiary, setTertiary] = useState('');

  // Clear inputs when game configuration changes
  useEffect(() => {
    setId('');
    setScore('');
    setSecondary('');
    setTertiary('');
    setError('');
    setSuccessMsg('');
  }, [gameConfig]);

  if (!gameConfig) return null;

  const triggerFeedback = (type, msg) => {
    if (type === 'error') {
      setError(msg);
      setSuccessMsg('');
    } else {
      setSuccessMsg(msg);
      setError('');
      setId('');
      setScore('');
      setSecondary('');
      setTertiary('');
    }
    setTimeout(() => {
      setError('');
      setSuccessMsg('');
    }, 4000);
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    const playerId = parseInt(id, 10);
    const primaryVal = parseInt(score, 10);
    const secondaryVal = parseFloat(secondary);

    if (isNaN(playerId)) {
      return triggerFeedback('error', 'Please select a Player ID.');
    }
    
    // Validate primary
    const pMetric = gameConfig.primaryMetric;
    if (isNaN(primaryVal) || primaryVal < pMetric.min || primaryVal > pMetric.max) {
      return triggerFeedback('error', `New ${pMetric.name} must be between ${pMetric.min} and ${pMetric.max}.`);
    }

    // Validate secondary
    const sMetric = gameConfig.secondaryMetric;
    if (isNaN(secondaryVal) || secondaryVal < sMetric.min || secondaryVal > sMetric.max) {
      return triggerFeedback('error', `New ${sMetric.name} must be between ${sMetric.min} and ${sMetric.max}.`);
    }

    // Validate tertiary if config has one
    let tertiaryVal = undefined;
    if (gameConfig.tertiaryMetric) {
      tertiaryVal = parseFloat(tertiary);
      const tMetric = gameConfig.tertiaryMetric;
      if (isNaN(tertiaryVal) || tertiaryVal < tMetric.min || tertiaryVal > tMetric.max) {
        return triggerFeedback('error', `New ${tMetric.name} must be between ${tMetric.min} and ${tMetric.max}.`);
      }
    }

    const targetPlayer = players.find(p => p.id === playerId);
    if (!targetPlayer) {
      return triggerFeedback('error', `Player with ID ${playerId} not found.`);
    }

    onUpdatePlayer(playerId, primaryVal, secondaryVal, tertiaryVal);
    triggerFeedback('success', `Player "${targetPlayer.name}" updated successfully.`);
  };

  const handleRemoveSubmit = (e) => {
    e.preventDefault();
    const playerId = parseInt(id, 10);

    if (isNaN(playerId)) {
      return triggerFeedback('error', 'Please select a Player ID.');
    }

    const targetPlayer = players.find(p => p.id === playerId);
    if (!targetPlayer) {
      return triggerFeedback('error', `Player with ID ${playerId} not found.`);
    }

    onRemovePlayer(playerId);
    triggerFeedback('success', `Player "${targetPlayer.name}" removed successfully.`);
  };

  return (
    <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', height: '100%' }}>
      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '1.25rem',
        paddingBottom: '0.5rem',
        gap: '1rem'
      }}>
        <button
          onClick={() => { setActiveTab('update'); setError(''); setSuccessMsg(''); }}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            color: activeTab === 'update' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0',
            borderBottom: activeTab === 'update' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            transition: 'all 0.2s',
            outline: 'none'
          }}
        >
          <UserCheck size={16} /> Update Player
        </button>
        <button
          onClick={() => { setActiveTab('remove'); setError(''); setSuccessMsg(''); }}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            color: activeTab === 'remove' ? 'var(--error)' : 'var(--text-secondary)',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0',
            borderBottom: activeTab === 'remove' ? `2px solid var(--error)` : '2px solid transparent',
            transition: 'all 0.2s',
            outline: 'none'
          }}
        >
          <UserMinus size={16} /> Remove Player
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem',
          marginBottom: '1rem',
          color: '#f87171',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem',
          marginBottom: '1rem',
          color: '#34d399',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <UserCheck size={16} style={{ flexShrink: 0 }} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tab: Update Player */}
      {activeTab === 'update' && (
        <form onSubmit={handleUpdateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="input-group">
            <label className="input-label">Select Player ID</label>
            {players.length === 0 ? (
              <input
                type="text"
                placeholder="No players available"
                className="input-field"
                disabled
              />
            ) : (
              <select
                value={id}
                onChange={(e) => {
                  const val = e.target.value;
                  setId(val);
                  const p = players.find(x => x.id === parseInt(val, 10));
                  if (p) {
                    setScore(p.score);
                    setSecondary(p.secondary);
                    if (p.tertiary !== undefined) {
                      setTertiary(p.tertiary);
                    } else {
                      setTertiary('');
                    }
                  }
                }}
                className="input-field"
                style={{ background: 'rgba(0, 0, 0, 0.4)' }}
                required
              >
                <option value="">-- Choose Player --</option>
                {players.map(p => (
                  <option key={p.id} value={p.id}>
                    ID: {p.id} - {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          
          {/* Dynamic Primary Metric Input */}
          <div className="input-group">
            <label className="input-label">New {gameConfig.primaryMetric.name}</label>
            <input
              type="number"
              placeholder={gameConfig.primaryMetric.placeholder}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="input-field"
              min={gameConfig.primaryMetric.min}
              max={gameConfig.primaryMetric.max}
              step={gameConfig.primaryMetric.step}
              required
              disabled={players.length === 0}
            />
          </div>

          {/* Dynamic Secondary Metric Input */}
          <div className="input-group">
            <label className="input-label">New {gameConfig.secondaryMetric.name}</label>
            <input
              type="number"
              placeholder={gameConfig.secondaryMetric.placeholder}
              value={secondary}
              onChange={(e) => setSecondary(e.target.value)}
              className="input-field"
              min={gameConfig.secondaryMetric.min}
              max={gameConfig.secondaryMetric.max}
              step={gameConfig.secondaryMetric.step}
              required
              disabled={players.length === 0}
            />
          </div>

          {/* Dynamic Tertiary Metric Input */}
          {gameConfig.tertiaryMetric && (
            <div className="input-group">
              <label className="input-label">New {gameConfig.tertiaryMetric.name}</label>
              <input
                type="number"
                placeholder={gameConfig.tertiaryMetric.placeholder}
                value={tertiary}
                onChange={(e) => setTertiary(e.target.value)}
                className="input-field"
                min={gameConfig.tertiaryMetric.min}
                max={gameConfig.tertiaryMetric.max}
                step={gameConfig.tertiaryMetric.step}
                required
                disabled={players.length === 0}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%' }} disabled={players.length === 0}>
            Update Player
          </button>
        </form>
      )}

      {/* Tab: Remove Player */}
      {activeTab === 'remove' && (
        <form onSubmit={handleRemoveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="input-group">
            <label className="input-label">Select Player to Remove</label>
            {players.length === 0 ? (
              <input
                type="text"
                placeholder="No players available"
                className="input-field"
                disabled
              />
            ) : (
              <select
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="input-field"
                style={{ background: 'rgba(0, 0, 0, 0.4)' }}
                required
              >
                <option value="">-- Choose Player --</option>
                {players.map(p => (
                  <option key={p.id} value={p.id}>
                    ID: {p.id} - {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <button type="submit" className="btn btn-danger" style={{ marginTop: '1rem', width: '100%' }} disabled={players.length === 0}>
            Remove Player
          </button>
        </form>
      )}
    </div>
  );
}
