import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TasteAnalytics } from '../../types/anime';

interface TasteChartsProps {
  analytics: TasteAnalytics;
}

const CHART_COLORS = [
  '#8b5cf6',
  '#38bdf8',
  '#ec4899',
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#a855f7',
  '#0ea5e9',
];

export const TasteCharts: React.FC<TasteChartsProps> = ({ analytics }) => {
  const hasGenreData = analytics.topGenres.length > 0;
  const hasRatingData = analytics.ratingDistribution.some((d) => d.count > 0);
  const hasRadarData = analytics.preferenceRadar.some((d) => d.score > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Genre Affinity Bar Chart */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10">
        <h3 className="font-display font-semibold text-base text-white mb-1">
          Top Genre Affinities
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Derived from your favourite genres, high ratings, and collection history.
        </p>
        {hasGenreData ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.topGenres.slice(0, 8)}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="genre"
                  stroke="#cbd5e1"
                  fontSize={11}
                  width={95}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1020',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="weight" name="Affinity Weight" radius={[0, 6, 6, 0]}>
                  {analytics.topGenres.slice(0, 8).map((entry, idx) => (
                    <Cell
                      key={entry.genre}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Select favourite genres or rate anime to populate genre affinities.
          </div>
        )}
      </div>

      {/* 2. Preference Radar */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10">
        <h3 className="font-display font-semibold text-base text-white mb-1">
          Taste Dimension Radar
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Multi-axis breakdown of your strongest genre clusters.
        </p>
        {hasRadarData ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={analytics.preferenceRadar}>
                <PolarGrid stroke="rgba(255,255,255,0.12)" />
                <PolarAngleAxis dataKey="subject" stroke="#cbd5e1" fontSize={11} />
                <Radar
                  name="Taste Score"
                  dataKey="score"
                  stroke="#a855f7"
                  fill="#8b5cf6"
                  fillOpacity={0.45}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1020',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Add at least 3 anime or genres to generate your taste radar.
          </div>
        )}
      </div>

      {/* 3. Rating Distribution Histogram */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10">
        <h3 className="font-display font-semibold text-base text-white mb-1">
          Your Rating Distribution
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Histogram of personal 1–10 scores ({analytics.totalInteractions} total interactions).
        </p>
        {hasRatingData ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.ratingDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="bucket" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1020',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="count" name="Anime Rated" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Rate anime in your collection or detail pages to view your score histogram.
          </div>
        )}
      </div>

      {/* 4. Format Distribution Donut */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10">
        <h3 className="font-display font-semibold text-base text-white mb-1">
          Format Breakdown
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Distribution across TV, Movie, OVA, ONA, and Special formats in your collection.
        </p>
        {analytics.typeDistribution.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.typeDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {analytics.typeDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1020',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Add anime to your collection to inspect format distribution.
          </div>
        )}
      </div>
    </div>
  );
};
