import React, { useState, useEffect } from 'react';
import { Search, Trophy, Medal, Award, SlidersHorizontal, Share2, Star, ShieldAlert } from 'lucide-react';
import { formatMetricValue } from '../utils/leaderboardUtils';

export default function LeaderboardTable({ players, onExportJSON, gameConfig }) {
  const [searchId, setSearchId] = useState('');
  const [topN, setTopN] = useState('all');
  const [searchResult, setSearchResult] = useState(null);
  const [searched, setSearched] = useState(false);

  // Clear search on game switch
  useEffect(() => {
    setSearchId('');
    setSearchResult(null);
    setSearched(false);
  }, [gameConfig]);

  if (!gameConfig) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    setSearched(true);
    const idNum = parseInt(searchId, 10);
    if (isNaN(idNum)) {
      setSearchResult(null);
      return;
    }

    // Find player rank
    const idx = players.findIndex(p => p.id === idNum);
    if (idx !== -1) {
      setSearchResult({
        player: players[idx],
        rank: idx + 1
      });
    } else {
      setSearchResult(null);
    }
  };

  const clearSearch = () => {
    setSearchId('');
    setSearchResult(null);
    setSearched(false);
  };

  const filteredPlayers = topN === 'all' ? players : players.slice(0, parseInt(topN, 10));

  const getRankBadge = (rank) => {
    if (rank === 1) return <span style={{ fontSize: '1.25rem' }} title="1st Place (Gold)">🥇</span>;
    if (rank === 2) return <span style={{ fontSize: '1.25rem' }} title="2nd Place (Silver)">🥈</span>;
    if (rank === 3) return <span style={{ fontSize: '1.25rem' }} title="3rd Place (Bronze)">🥉</span>;
    return <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>#{rank}</span>;
  };

  return (
    <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Header: Title and Controls */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '1rem'
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>{gameConfig.icon}</span>
          {gameConfig.name} Standings
        </h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {players.length > 0 && (
            <button 
              onClick={onExportJSON} 
              className="btn btn-secondary" 
              style={{ padding: '0.5rem 0.85rem', fontSize: '0.8rem' }}
              title="Export leaderboard as JSON"
            >
              <Share2 size={14} /> Export
            </button>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid var(--border-color)', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-md)' }}>
            <SlidersHorizontal size={14} style={{ color: 'var(--text-secondary)' }} />
            <select
              value={topN}
              onChange={(e) => setTopN(e.target.value)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)',
                fontSize: '0.8rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">Show All</option>
              <option value="3">Top 3 Only</option>
              <option value="5">Top 5 Only</option>
              <option value="10">Top 10 Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* ID Search Form */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="number"
            placeholder="Search Player by ID..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="input-field"
            style={{ width: '100%', paddingLeft: '2.25rem' }}
            required
          />
        </div>
        <button type="submit" className="btn btn-secondary" style={{ padding: '0.625rem 1rem' }}>
          Search
        </button>
        {searched && (
          <button type="button" onClick={clearSearch} className="btn btn-secondary" style={{ padding: '0.625rem 1rem', borderColor: 'var(--error)', color: '#f87171' }}>
            Clear
          </button>
        )}
      </form>

      {/* Search Results Display */}
      {searched && (
        <div className="animate-fade-in" style={{
          background: searchResult ? 'rgba(99, 102, 241, 0.08)' : 'rgba(239, 68, 68, 0.08)',
          border: `1px solid ${searchResult ? 'rgba(99, 102, 241, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          {searchResult ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                  Competitor Found
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Rank: <strong style={{ color: 'var(--text-primary)' }}>#{searchResult.rank}</strong>
                </span>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                gap: '0.5rem',
                fontSize: '0.85rem',
                marginTop: '0.25rem'
              }}>
                <div>ID: <strong style={{ color: 'var(--text-primary)' }}>{searchResult.player.id}</strong></div>
                <div>Name: <strong style={{ color: 'var(--text-primary)' }}>{searchResult.player.name}</strong></div>
                <div>{gameConfig.primaryMetric.name}: <strong style={{ color: 'var(--success)' }}>{searchResult.player.score}</strong></div>
                <div>{gameConfig.secondaryMetric.name}: <strong style={{ color: 'var(--info)' }}>{formatMetricValue(searchResult.player.secondary, gameConfig.secondaryMetric)}</strong></div>
                {gameConfig.tertiaryMetric && (
                  <div>{gameConfig.tertiaryMetric.name}: <strong style={{ color: 'var(--accent-secondary)' }}>{formatMetricValue(searchResult.player.tertiary, gameConfig.tertiaryMetric)}</strong></div>
                )}
              </div>
            </>
          ) : (
            <div style={{ color: '#f87171', fontSize: '0.85rem', fontWeight: 600 }}>
              ❌ Player with ID "{searchId}" not found in this game's leaderboard.
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        {filteredPlayers.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3rem 1rem',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            gap: '1rem'
          }}>
            <Medal size={48} style={{ color: 'var(--text-muted)', strokeWidth: 1 }} />
            <div>
              <p style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>No Competitors Seeded</p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Add a player or click "Seed" in the Match Simulator!
              </p>
            </div>
          </div>
        ) : (
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '0.9rem'
          }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Rank</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Player ID</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{gameConfig.primaryMetric.name}</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{gameConfig.secondaryMetric.name}</th>
                {gameConfig.tertiaryMetric && (
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{gameConfig.tertiaryMetric.name}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((player, idx) => {
                const rank = players.findIndex(p => p.id === player.id) + 1;
                const isHighlighted = searchResult && searchResult.player.id === player.id;
                
                return (
                  <tr
                    key={player.id}
                    className="leaderboard-row"
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      background: isHighlighted 
                        ? 'rgba(99, 102, 241, 0.15)' 
                        : (rank <= 3 ? 'rgba(255, 255, 255, 0.01)' : 'transparent'),
                      transition: 'all 0.3s ease-out',
                      outline: isHighlighted ? '1.5px solid var(--accent-primary)' : 'none',
                      borderRadius: isHighlighted ? 'var(--radius-sm)' : 'none'
                    }}
                  >
                    {/* Rank */}
                    <td style={{ padding: '0.875rem 1rem', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {getRankBadge(rank)}
                      </div>
                    </td>
                    
                    {/* ID */}
                    <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', color: isHighlighted ? 'var(--text-primary)' : 'var(--text-secondary)', verticalAlign: 'middle' }}>
                      {player.id}
                    </td>
                    
                    {/* Name */}
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 600, color: 'var(--text-primary)', verticalAlign: 'middle' }}>
                      {player.name}
                    </td>
                    
                    {/* Primary */}
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--success)', verticalAlign: 'middle' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Award size={14} style={{ color: 'var(--success)' }} />
                        {player.score}
                      </span>
                    </td>
                    
                    {/* Secondary */}
                    <td style={{ padding: '0.875rem 1rem', color: 'var(--info)', verticalAlign: 'middle' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontFamily: 'monospace' }}>
                        <Star size={14} style={{ color: 'var(--info)' }} />
                        {formatMetricValue(player.secondary, gameConfig.secondaryMetric)}
                      </span>
                    </td>

                    {/* Tertiary */}
                    {gameConfig.tertiaryMetric && (
                      <td style={{ padding: '0.875rem 1rem', color: 'var(--accent-secondary)', verticalAlign: 'middle' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontFamily: 'monospace' }}>
                          <Star size={14} style={{ color: 'var(--accent-secondary)' }} />
                          {formatMetricValue(player.tertiary, gameConfig.tertiaryMetric)}
                        </span>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
