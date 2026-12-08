import {
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  Compass,
  Database,
  Gem,
  Heart,
  History,
  Info,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimeCard } from '../components/AnimeCard/AnimeCard';
import { TasteCharts } from '../components/Charts/TasteCharts';
import { SkeletonGrid } from '../components/LoadingStates/SkeletonCard';
import { useAnime } from '../context/AnimeContext';
import type { RecommendationItem } from '../types/anime';

interface SectionConfig {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  items: RecommendationItem[];
}

export function Recommendations() {
  const {
    recommendations,
    computingRecommendations,
    refreshRecommendations,
    tasteAnalytics,
    collabStats,
    importRatingsCsv,
    clearCollabData,
    importProgress,
    openOnboarding,
    loading,
  } = useAnime();

  const [expandedWhyId, setExpandedWhyId] = useState<number | null>(null);
  const [minCommonUsers, setMinCommonUsers] = useState(5);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sections: SectionConfig[] = useMemo(() => {
    if (!recommendations) return [];
    return [
      {
        id: 'for-you',
        title: 'Recommended Anime',
        subtitle:
          'Top hybrid matches blending content similarity, collaborative filtering, rating quality, and popularity.',
        icon: Sparkles,
        accentClass: 'text-violet-400',
        items: recommendations.topPicks,
      },
      {
        id: 'genre-matches',
        title: 'Best Genre Matches',
        subtitle:
          'Strongest alignment with your TF-IDF weighted genre taste profile.',
        icon: Heart,
        accentClass: 'text-pink-400',
        items: recommendations.bestGenreMatches,
      },
      {
        id: 'similar-favs',
        title: 'Similar to Your Favourites',
        subtitle:
          'Closest cosine-similarity matches to the anime you marked as favourites.',
        icon: Star,
        accentClass: 'text-amber-400',
        items: recommendations.similarToFavorites,
      },
      {
        id: 'rating-history',
        title: 'Based on Your Rating History',
        subtitle:
          'Item-item collaborative patterns and taste signals derived from anime you rated.',
        icon: History,
        accentClass: 'text-sky-400',
        items: recommendations.basedOnRatingHistory,
      },
      {
        id: 'highly-rated',
        title: 'Highly Rated Discoveries',
        subtitle:
          'High Bayesian-confidence anime tailored to your preferred formats and quality threshold.',
        icon: BrainCircuit,
        accentClass: 'text-indigo-400',
        items: recommendations.highlyRatedDiscoveries,
      },
      {
        id: 'hidden-gems',
        title: 'Hidden Gems',
        subtitle:
          'High-rated, under-the-radar titles that match your taste without mainstream saturation.',
        icon: Gem,
        accentClass: 'text-emerald-400',
        items: recommendations.hiddenGems,
      },
      {
        id: 'new-genres',
        title: 'New Genre Exploration',
        subtitle:
          'Acclaimed series outside your usual top genres to expand your horizons.',
        icon: Compass,
        accentClass: 'text-cyan-400',
        items: recommendations.newGenreExploration,
      },
    ];
  }, [recommendations]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importRatingsCsv(file, minCommonUsers);
    e.target.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-medium">
            <BrainCircuit className="w-3.5 h-3.5" />
            Hybrid Client-Side ML Engine
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Your Personal <span className="gradient-text">Anime Intelligence</span>
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Every score below is a <strong className="text-white">Model Similarity Score</strong>{' '}
            (0–100%), not a probability — computed locally in a Web Worker from content TF-IDF vectors,
            item-item collaborative signals, Bayesian rating quality, and popularity balance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openOnboarding}
            className="px-4 py-2.5 rounded-xl glass-card text-sm font-medium text-slate-200 hover:text-white hover:border-violet-400/50 transition flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            Calibrate Taste
          </button>
          <Link
            to="/preferences"
            className="px-4 py-2.5 rounded-xl glass-card text-sm font-medium text-slate-200 hover:text-white hover:border-sky-400/50 transition flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-sky-400" />
            Tune Weights
          </Link>
          <button
            type="button"
            onClick={refreshRecommendations}
            disabled={computingRecommendations || loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 text-white text-sm font-semibold shadow-lg shadow-violet-600/25 transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${computingRecommendations ? 'animate-spin' : ''}`}
            />
            {computingRecommendations ? 'Computing...' : 'Refresh Recommendations'}
          </button>
        </div>
      </div>

      {/* Cold-Start Banner */}
      {recommendations?.isColdStartFallback && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-semibold text-white text-sm">
                Cold-Start Mode Active — Insufficient Personal Signals
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Rather than pretending to know your taste, ANIMEVERSE is showing confidence-ranked
                discoveries. Select at least 5 favourite anime or genres to unlock personalized hybrid scoring.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openOnboarding}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs shrink-0 transition cursor-pointer"
          >
            Start Taste Onboarding
          </button>
        </div>
      )}

      {/* Visual Preference Profile & Charts */}
      {tasteAnalytics && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                How AI Understands Your Taste
              </h2>
              <p className="text-xs text-slate-400">
                {tasteAnalytics.totalInteractions} tracked interactions
                {tasteAnalytics.averageUserRating !== null
                  ? ` · Mean personal score ${tasteAnalytics.averageUserRating.toFixed(1)}/10`
                  : ''}
                {tasteAnalytics.dominantType
                  ? ` · Dominant format: ${tasteAnalytics.dominantType}`
                  : ''}
              </p>
            </div>
          </div>
          <TasteCharts analytics={tasteAnalytics} />
        </section>
      )}

      {/* Collaborative Filtering Dataset Integration (7.8M rating.csv Web Worker) */}
      <section className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-sky-400" />
              Collaborative Filtering Index (rating.csv)
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              Load your <code className="text-sky-300">rating.csv</code> (~7.8M rows) directly in the
              browser using a dedicated Web Worker + chunked PapaParse streaming. Unrated{' '}
              <code className="text-slate-200">-1</code> entries are automatically ignored and sparse
              item-item similarities are persisted in IndexedDB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 px-3 py-2 rounded-xl border border-white/10">
              <span>Min common users:</span>
              <input
                type="number"
                min={2}
                max={50}
                value={minCommonUsers}
                onChange={(e) => setMinCommonUsers(Math.max(2, Number(e.target.value) || 5))}
                className="w-14 bg-transparent text-white font-semibold focus:outline-none text-right"
              />
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={importProgress?.stage === 'parsing' || importProgress?.stage === 'indexing'}
              className="px-4 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-xs font-semibold transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Import rating.csv
            </button>

            {collabStats && (
              <button
                type="button"
                onClick={clearCollabData}
                className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Index
              </button>
            )}
          </div>
        </div>

        {importProgress && (
          <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-slate-200">{importProgress.message}</span>
            <span className="text-sky-300 font-mono">
              {importProgress.rowsProcessed.toLocaleString()} rows processed
            </span>
          </div>
        )}

        {collabStats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-white/5 p-3 border border-white/10">
              <div className="text-slate-400">Valid Ratings Kept</div>
              <div className="text-base font-bold text-white mt-0.5">
                {collabStats.keptRows.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 p-3 border border-white/10">
              <div className="text-slate-400">-1 Unrated Ignored</div>
              <div className="text-base font-bold text-slate-200 mt-0.5">
                {collabStats.ignoredUnrated.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 p-3 border border-white/10">
              <div className="text-slate-400">Indexed Anime</div>
              <div className="text-base font-bold text-violet-300 mt-0.5">
                {collabStats.indexedItems.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 p-3 border border-white/10">
              <div className="text-slate-400">Min Common Threshold</div>
              <div className="text-base font-bold text-sky-300 mt-0.5">
                {collabStats.minCommonUsers ?? 5} users
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Recommendation Sections */}
      {loading || (!recommendations && computingRecommendations) ? (
        <SkeletonGrid count={6} />
      ) : (
        <div className="space-y-12">
          {sections.map((section) => {
            if (section.items.length === 0) return null;
            const Icon = section.icon;
            return (
              <section key={section.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                      <Icon className={`w-5 h-5 ${section.accentClass}`} />
                      {section.title}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">{section.subtitle}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {section.items.length} matches
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {section.items.slice(0, 12).map((rec) => {
                    const isExpanded = expandedWhyId === rec.anime.id;
                    return (
                      <div key={rec.anime.id} className="flex flex-col gap-2">
                        <AnimeCard
                          anime={rec.anime}
                          similarityScore={rec.breakdown.hybridScore}
                          reasonBadge={rec.explanations[0]}
                          lazyEnrich
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedWhyId(isExpanded ? null : rec.anime.id)
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-slate-300 hover:text-white transition flex items-center justify-between cursor-pointer"
                        >
                          <span>Why this recommendation?</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-violet-400" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="rounded-xl glass-panel p-3 text-[11px] space-y-2 border border-violet-500/30">
                            <div className="font-semibold text-violet-300">
                              Model Similarity Score:{' '}
                              {Math.round(rec.breakdown.hybridScore * 100)}%
                            </div>
                            <div className="space-y-1 text-slate-300">
                              <div className="flex justify-between">
                                <span>Content</span>
                                <span>{Math.round(rec.breakdown.contentScore * 100)}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Collaborative</span>
                                <span>
                                  {Math.round(rec.breakdown.collaborativeScore * 100)}%
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>Bayesian Quality</span>
                                <span>{Math.round(rec.breakdown.ratingScore * 100)}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Popularity</span>
                                <span>{Math.round(rec.breakdown.popularityScore * 100)}%</span>
                              </div>
                            </div>
                            <ul className="space-y-1 pt-1 border-t border-white/10 text-slate-300 list-disc list-inside">
                              {rec.explanations.map((exp, idx) => (
                                <li key={idx}>{exp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
