import React from 'react';
import { Users, Trophy, Award, Target } from 'lucide-react';
import { formatMetricValue } from '../utils/leaderboardUtils';

export default function DashboardStats({ players, gameConfig }) {
  if (!gameConfig) return null;

  const totalPlayers = players.length;
  const topPlayer = players.length > 0 ? players[0] : null;

  // Calculate average primary metric
  const avgPrimary = players.length > 0 
    ? Math.round(players.reduce((sum, p) => sum + p.score, 0) / players.length)
    : 0;

  // Calculate average secondary metric
  const avgSecondary = players.length > 0 
    ? parseFloat((players.reduce((sum, p) => sum + p.secondary, 0) / players.length).toFixed(2))
    : 0;

  // Top player details string showing primary, secondary and optional tertiary metrics
  let topPlayerDetails = "No competitors yet";
  if (topPlayer) {
    topPlayerDetails = `${gameConfig.primaryMetric.name}: ${topPlayer.score} (${formatMetricValue(topPlayer.secondary, gameConfig.secondaryMetric)}`;
    if (gameConfig.tertiaryMetric && topPlayer.tertiary !== undefined) {
      topPlayerDetails += `, ${formatMetricValue(topPlayer.tertiary, gameConfig.tertiaryMetric)}`;
    }
    topPlayerDetails += ")";
  }

  const stats = [
    {
      title: "Active Players",
      value: totalPlayers,
      subtext: "Competitors registered",
      icon: Users,
      color: "from-blue-500/20 to-indigo-500/20 text-indigo-400",
    },
    {
      title: "Top Competitor",
      value: topPlayer ? topPlayer.name : "N/A",
      subtext: topPlayerDetails,
      icon: Trophy,
      color: "from-amber-500/20 to-yellow-500/20 text-amber-400",
    },
    {
      title: `Avg ${gameConfig.primaryMetric.name}`,
      value: avgPrimary,
      subtext: "Primary performance index",
      icon: Award,
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-400",
    },
    {
      title: `Avg ${gameConfig.secondaryMetric.name}`,
      value: formatMetricValue(avgSecondary, gameConfig.secondaryMetric),
      subtext: "Secondary efficiency rating",
      icon: Target,
      color: "from-pink-500/20 to-rose-500/20 text-rose-400",
    },
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: '1.25rem',
      marginBottom: '2rem'
    }}>
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div key={idx} className="glass-card animate-fade-in" style={{
            padding: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            animationDelay: `${idx * 50}ms`
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', zIndex: 2 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {stat.title}
              </span>
              <span style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-display)', margin: '0.25rem 0' }}>
                {stat.value}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {stat.subtext}
              </span>
            </div>
            
            <div className={`bg-gradient-to-tr ${stat.color}`} style={{
              width: '3.5rem',
              height: '3.5rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2
            }}>
              <Icon size={24} />
            </div>

            {/* Glowing background blob */}
            <div style={{
              position: 'absolute',
              top: '-50%',
              right: '-20%',
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
              zIndex: 1
            }} />
          </div>
        );
      })}
    </div>
  );
}
