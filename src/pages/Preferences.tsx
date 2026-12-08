import {
  Ban,
  Heart,
  Languages,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { TasteCharts } from '../components/Charts/TasteCharts';
import { useAnime } from '../context/AnimeContext';
import type { EpisodeRangePreference, HybridWeights } from '../types/anime';

const EPISODE_OPTIONS: { value: EpisodeRangePreference; label: string }[] = [
  { value: 'any', label: 'Any Length' },
  { value: 'short', label: 'Short (1–12 eps)' },
  { value: 'medium', label: 'Standard (13–26 eps)' },
  { value: 'long', label: 'Long-running (27+ eps)' },
  { value: 'movie', label: 'Movies / Single Entry' },
];

export function Preferences() {
  const {
    metadata,
    catalog,
    animeMap,
    collection,
    preferences,
    updatePreferences,
    resetPreferences,
    toggleFavorite,
    tasteAnalytics,
    openOnboarding,
  } = useAnime();

  const [favSearch, setFavSearch] = useState('');

  const allGenres = useMemo(() => metadata?.genres ?? [], [metadata]);
  const allTypes = useMemo(() => metadata?.types ?? ['TV', 'Movie', 'OVA', 'Special', 'ONA'], [metadata]);

  const favoriteAnimeItems = useMemo(() => {
    return collection
      .filter((c) => c.isFavorite)
      .map((c) => animeMap.get(c.animeId))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
  }, [collection, animeMap]);

  const favSearchResults = useMemo(() => {
    const q = favSearch.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter((a) => a.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [catalog, favSearch]);

  const toggleFavoriteGenre = (genre: string) => {
    const exists = preferences.favoriteGenres.includes(genre);
    updatePreferences({
      favoriteGenres: exists
        ? preferences.favoriteGenres.filter((g) => g !== genre)
        : [...preferences.favoriteGenres, genre],
      dislikedGenres: preferences.dislikedGenres.filter((g) => g !== genre),
    });
  };

  const toggleDislikedGenre = (genre: string) => {
    const exists = preferences.dislikedGenres.includes(genre);
    updatePreferences({
      dislikedGenres: exists
        ? preferences.dislikedGenres.filter((g) => g !== genre)
        : [...preferences.dislikedGenres, genre],
      favoriteGenres: preferences.favoriteGenres.filter((g) => g !== genre),
    });
  };

  const togglePreferredType = (type: string) => {
    const exists = preferences.preferredTypes.includes(type);
    updatePreferences({
      preferredTypes: exists
        ? preferences.preferredTypes.filter((t) => t !== type)
        : [...preferences.preferredTypes, type],
    });
  };

  const updateWeight = (key: keyof HybridWeights, value: number) => {
    updatePreferences({
      weights: {
        ...preferences.weights,
        [key]: value,
      },
    });
  };

  const weightSum =
    preferences.weights.content +
    preferences.weights.collaborative +
    preferences.weights.rating +
    preferences.weights.popularity;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            User Preference <span className="gradient-text">Profile</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Configure your genres, formats, diversity, and hybrid ML weights. Changes immediately recalculate your recommendations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openOnboarding}
            className="px-4 py-2 rounded-xl glass-card text-xs font-semibold text-violet-300 hover:text-white flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Re-run Onboarding Wizard
          </button>
          <button
            type="button"
            onClick={resetPreferences}
            className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Preferences
          </button>
        </div>
      </div>

      {/* Visual Taste Representation */}
      {tasteAnalytics && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">
            Visual Anime Taste Profile
          </h2>
          <TasteCharts analytics={tasteAnalytics} />
        </section>
      )}

      {/* Favourite & Disliked Genres */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-400" />
              Favourite Genres ({preferences.favoriteGenres.length})
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {allGenres.map((genre) => {
              const active = preferences.favoriteGenres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleFavoriteGenre(genre)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-violet-600/35 border-violet-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </section>

        <section className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Ban className="w-5 h-5 text-amber-400" />
              Disliked Genres ({preferences.dislikedGenres.length})
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {allGenres.map((genre) => {
              const active = preferences.dislikedGenres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleDislikedGenre(genre)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-rose-600/35 border-rose-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Favourite Anime Picker */}
      <section className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-white">
            Favourite Anime ({favoriteAnimeItems.length})
          </h2>
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={favSearch}
              onChange={(e) => setFavSearch(e.target.value)}
              placeholder="Add favourite anime by title..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-violet-400"
            />
          </div>
        </div>

        {favSearchResults.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {favSearchResults.map((a) => {
              const isFav = favoriteAnimeItems.some((f) => f.id === a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    void toggleFavorite(a.id);
                    setFavSearch('');
                  }}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left flex items-center justify-between gap-2 text-xs cursor-pointer"
                >
                  <span className="text-slate-200 truncate">{a.name}</span>
                  <span className="text-violet-300 font-semibold shrink-0">
                    {isFav ? 'Remove' : '+ Add'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {favoriteAnimeItems.length === 0 ? (
          <p className="text-xs text-slate-400">
            No favourite anime selected yet. Search above or click the heart icon on any anime card.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favoriteAnimeItems.map((anime) => (
              <span
                key={anime.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-xs text-rose-100"
              >
                {anime.name}
                <button
                  type="button"
                  onClick={() => void toggleFavorite(anime.id)}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Formats, Quality, Episode Range, Diversity & Language */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-card rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-white">
            Format, Length & Quality Filters
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300">
              Preferred Anime Types
            </label>
            <div className="flex flex-wrap gap-2">
              {allTypes.map((type) => {
                const active = preferences.preferredTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => togglePreferredType(type)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-sky-500/30 border-sky-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300">
              Preferred Episode Range
            </label>
            <select
              value={preferences.episodeRange}
              onChange={(e) =>
                updatePreferences({
                  episodeRange: e.target.value as EpisodeRangePreference,
                })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-violet-400"
            >
              {EPISODE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Minimum Community Rating</span>
              <span className="text-amber-300 font-semibold">
                {preferences.minRating.toFixed(1)}+
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={9}
              step={0.5}
              value={preferences.minRating}
              onChange={(e) => updatePreferences({ minRating: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Recommendation Diversity</span>
              <span className="text-sky-300 font-semibold">
                {Math.round(preferences.diversity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={preferences.diversity}
              onChange={(e) => updatePreferences({ diversity: Number(e.target.value) })}
              className="w-full accent-sky-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-violet-400" />
              Interface Language
            </label>
            <select
              value={preferences.language}
              onChange={(e) =>
                updatePreferences({
                  language: e.target.value as 'en' | 'ja-romaji',
                })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-violet-400"
            >
              <option value="en">English (EN)</option>
              <option value="ja-romaji">Japanese Romaji Titles</option>
            </select>
          </div>
        </section>

        {/* Hybrid Engine Weights */}
        <section className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-violet-400" />
              Hybrid Recommendation Weights
            </h2>
            <span className="text-xs text-slate-400">
              Auto-normalized (sum: {Math.round(weightSum * 100)}%)
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Default starting weights: 45% Content Similarity, 35% Collaborative Filtering, 15% Bayesian Rating Quality, 5% Popularity.
          </p>

          {(
            [
              { key: 'content', label: 'Content Similarity (TF-IDF + Cosine)', color: 'accent-violet-500' },
              { key: 'collaborative', label: 'Collaborative Filtering (Item-Item)', color: 'accent-sky-500' },
              { key: 'rating', label: 'Bayesian Rating Quality', color: 'accent-amber-500' },
              { key: 'popularity', label: 'Community Popularity Balance', color: 'accent-emerald-500' },
            ] as const
          ).map((row) => (
            <div key={row.key} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200">{row.label}</span>
                <span className="text-white font-semibold">
                  {Math.round(preferences.weights[row.key] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={preferences.weights[row.key]}
                onChange={(e) => updateWeight(row.key, Number(e.target.value))}
                className={`w-full ${row.color}`}
              />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
