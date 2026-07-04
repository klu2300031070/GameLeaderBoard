import React, { useState, useEffect } from 'react';
import { UserPlus, AlertCircle, CheckCircle } from 'lucide-react';

export default function AddPlayerForm({ players, onAddPlayer, gameConfig }) {
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [score, setScore] = useState('');
  const [secondary, setSecondary] = useState('');
  const [tertiary, setTertiary] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Clear inputs when the game changes
  useEffect(() => {
    setId('');
    setName('');
    setScore('');
    setSecondary('');
    setTertiary('');
    setError('');
    setSuccess('');
  }, [gameConfig]);

  if (!gameConfig) return null;

  const triggerFeedback = (type, msg) => {
    if (type === 'error') {
      setError(msg);
      setSuccess('');
    } else {
      setSuccess(msg);
      setError('');
      setId('');
      setName('');
      setScore('');
      setSecondary('');
      setTertiary('');
    }
    setTimeout(() => {
      setError('');
      setSuccess('');
    }, 4000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const playerId = parseInt(id, 10);
    const primaryVal = parseInt(score, 10);
    const secondaryVal = parseFloat(secondary);

    if (isNaN(playerId) || playerId <= 0) {
      return triggerFeedback('error', 'Player ID must be a positive integer.');
    }
    if (!name.trim()) {
      return triggerFeedback('error', 'Player Name cannot be blank.');
    }
    
    // Validate primary metric
    const pMetric = gameConfig.primaryMetric;
    if (isNaN(primaryVal) || primaryVal < pMetric.min || primaryVal > pMetric.max) {
      return triggerFeedback('error', `${pMetric.name} must be a number between ${pMetric.min} and ${pMetric.max}.`);
    }

    // Validate secondary metric
    const sMetric = gameConfig.secondaryMetric;
    if (isNaN(secondaryVal) || secondaryVal < sMetric.min || secondaryVal > sMetric.max) {
      return triggerFeedback('error', `${sMetric.name} must be a number between ${sMetric.min} and ${sMetric.max}.`);
    }

    // Validate tertiary metric if config has one
    let tertiaryVal = undefined;
    if (gameConfig.tertiaryMetric) {
      tertiaryVal = parseFloat(tertiary);
      const tMetric = gameConfig.tertiaryMetric;
      if (isNaN(tertiaryVal) || tertiaryVal < tMetric.min || tertiaryVal > tMetric.max) {
        return triggerFeedback('error', `${tMetric.name} must be a number between ${tMetric.min} and ${tMetric.max}.`);
      }
    }

    // Check duplicate ID
    if (players.some(p => p.id === playerId)) {
      return triggerFeedback('error', `Player with ID ${playerId} already exists.`);
    }

    onAddPlayer(playerId, name.trim(), primaryVal, secondaryVal, tertiaryVal);
    triggerFeedback('success', `Player "${name.trim()}" successfully registered!`);
  };

  return (
    <div className="glass-card animate-fade-in" style={{ padding: '1.5rem' }}>
      <h3 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '1.1rem',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '0.5rem'
      }}>
        <UserPlus size={18} style={{ color: 'var(--accent-primary)' }} />
        Add New Player
      </h3>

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

      {success && (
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
          <CheckCircle size={16} style={{ flexShrink: 0 }} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="input-group">
          <label className="input-label">Player ID</label>
          <input
            type="number"
            placeholder="e.g. 106"
            value={id}
            onChange={(e) => setId(e.target.value)}
            className="input-field"
            min="1"
            required
          />
        </div>

        <div className="input-group">
          <label className="input-label">Player Name</label>
          <input
            type="text"
            placeholder="e.g. Charlie"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            maxLength={15}
            required
          />
        </div>

        {/* Dynamic Primary Metric Input */}
        <div className="input-group">
          <label className="input-label">{gameConfig.primaryMetric.name}</label>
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
          />
        </div>

        {/* Dynamic Secondary Metric Input */}
        <div className="input-group">
          <label className="input-label">{gameConfig.secondaryMetric.name}</label>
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
          />
        </div>

        {/* Dynamic Tertiary Metric Input */}
        {gameConfig.tertiaryMetric && (
          <div className="input-group">
            <label className="input-label">{gameConfig.tertiaryMetric.name}</label>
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
            />
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>
          Add Player
        </button>
      </form>
    </div>
  );
}
