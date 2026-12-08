import {
  Bookmark,
  CheckCircle2,
  Eye,
  Film,
  Heart,
  Minus,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAnime } from '../context/AnimeContext';
import type { AnimeRecord, CollectionItem, CollectionStatus } from '../types/anime';

type CollectionTab = 'favorites' | 'watchlist' | 'watching' | 'completed';
type SortOption = 'updated' | 'userRating' | 'communityRating' | 'title';

const TABS: {
  id: CollectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}[] = [
  { id: 'favorites', label: 'Favourite Anime', icon: Heart, accent: 'text-rose-400' },
  { id: 'watchlist', label: 'Watch Queue', icon: Bookmark, accent: 'text-sky-400' },
  { id: 'watching', label: 'Currently Watching', icon: Eye, accent: 'text-violet-400' },
  { id: 'completed', label: 'Completed Anime', icon: CheckCircle2, accent: 'text-emerald-400' },
];

export function MyCollection() {
  const {
    collection,
    animeMap,
    jikanCache,
    toggleFavorite,
    setCollectionStatus,
    setUserRating,
    setEpisodesWatched,
    removeFromCollection,
    clearCollection,
  } = useAnime();

  const [activeTab, setActiveTab] = useState<CollectionTab>('favorites');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('updated');

  const counts = useMemo(() => {
    let favorites = 0;
    let watchlist = 0;
    let watching = 0;
    let completed = 0;
    for (const item of collection) {
      if (item.isFavorite) favorites += 1;
      if (item.status === 'watchlist') watchlist += 1;
      if (item.status === 'watching') watching += 1;
      if (item.status === 'completed') completed += 1;
    }
    return {
      favorites,
      watchlist,
      watching,
      completed,
    };
  }, [collection]);

  const availableTypes = useMemo(() => {
    const types = new Set<string>();
    for (const item of collection) {
      const anime = animeMap.get(item.animeId);
      if (anime?.type) types.add(anime.type);
    }
    return ['ALL', ...Array.from(types).sort()];
  }, [collection, animeMap]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: { item: CollectionItem; anime: AnimeRecord }[] = [];

    for (const item of collection) {
      const inTab =
        activeTab === 'favorites' ? item.isFavorite : item.status === activeTab;
      if (!inTab) continue;

      const anime = animeMap.get(item.animeId);
      if (!anime) continue;

      if (typeFilter !== 'ALL' && anime.type !== typeFilter) continue;
      if (
        q &&
        !anime.name.toLowerCase().includes(q) &&
        !anime.genres.some((g) => g.toLowerCase().includes(q))
      ) {
        continue;
      }

      list.push({ item, anime });
    }

    list.sort((a, b) => {
      if (sortBy === 'title') return a.anime.name.localeCompare(b.anime.name);
      if (sortBy === 'userRating') {
        return (b.item.userRating ?? 0) - (a.item.userRating ?? 0);
      }
      if (sortBy === 'communityRating') {
        return (b.anime.rating ?? 0) - (a.anime.rating ?? 0);
      }
      return b.item.updatedAt - a.item.updatedAt;
    });

    return list;
  }, [collection, animeMap, activeTab, searchQuery, typeFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            My Anime <span className="gradient-text">Collection</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            All favourites, watchlists, ratings, and episode progress are persisted locally in IndexedDB.
          </p>
        </div>
        {collection.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear your entire local anime collection?')) {
                void clearCollection();
              }
            }}
            className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear Collection
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                active
                  ? 'glass-panel border-violet-500/60 shadow-lg shadow-violet-500/10'
                  : 'glass-card border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-5 h-5 ${tab.accent}`} />
                <span className="text-lg font-display font-bold text-white">
                  {counts[tab.id]}
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-200 mt-2">
                {tab.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your collection by title or genre..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-violet-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-400"
          >
            {availableTypes.map((t) => (
              <option key={t} value={t}>
                {t === 'ALL' ? 'All Formats' : t}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-400"
          >
            <option value="updated">Recently Updated</option>
            <option value="userRating">Your Rating (High–Low)</option>
            <option value="communityRating">Community Rating</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Collection List */}
      {filteredEntries.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center space-y-4">
          <Film className="w-10 h-10 text-slate-500 mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-white">
              No anime in this section yet
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Explore the catalog to add favourites, queue shows to watch later, or track your progress.
            </p>
          </div>
          <Link
            to="/discover"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 text-white text-sm font-semibold"
          >
            Discover Anime
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map(({ item, anime }) => {
            const jikan = jikanCache[anime.id];
            const totalEps = anime.episodes;
            const watched = item.episodesWatched ?? 0;
            const progressPct =
              totalEps && totalEps > 0
                ? Math.min(100, Math.round((watched / totalEps) * 100))
                : null;

            return (
              <div
                key={anime.id}
                className="glass-card rounded-2xl p-4 flex gap-4 border border-white/10 hover:border-violet-500/40 transition"
              >
                <Link
                  to={`/anime/${anime.id}`}
                  className="w-24 h-36 rounded-xl overflow-hidden bg-slate-900 border border-white/10 shrink-0 flex items-center justify-center"
                >
                  {jikan?.imageUrl ? (
                    <img
                      src={jikan.imageUrl}
                      alt={anime.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-2 text-center">
                      <span className="text-[10px] font-semibold text-violet-300 uppercase">
                        {anime.type}
                      </span>
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/anime/${anime.id}`}
                        className="font-display font-semibold text-white hover:text-violet-300 transition line-clamp-1"
                      >
                        {anime.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => void toggleFavorite(anime.id)}
                        title={item.isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer shrink-0"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            item.isFavorite
                              ? 'text-rose-400 fill-rose-400'
                              : 'text-slate-400'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                      <span>{anime.type}</span>
                      <span>·</span>
                      <span>{totalEps ? `${totalEps} eps` : 'Unknown eps'}</span>
                      {anime.rating !== null && (
                        <>
                          <span>·</span>
                          <span className="text-amber-300 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-300" />
                            {anime.rating.toFixed(2)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Episode Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Progress</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void setEpisodesWatched(anime.id, Math.max(0, watched - 1))
                          }
                          className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-slate-200 font-mono">
                          {watched}
                          {totalEps ? ` / ${totalEps}` : ' eps'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void setEpisodesWatched(
                              anime.id,
                              totalEps ? Math.min(totalEps, watched + 1) : watched + 1
                            )
                          }
                          className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    {progressPct !== null && (
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Category Switcher, Personal Rating & Remove */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                    <select
                      value={item.status ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        void setCollectionStatus(
                          anime.id,
                          val ? (val as CollectionStatus) : null
                        );
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-400"
                    >
                      <option value="">No Watch Status</option>
                      <option value="watchlist">Watch Queue</option>
                      <option value="watching">Currently Watching</option>
                      <option value="completed">Completed</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <select
                        value={item.userRating ?? ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          void setUserRating(anime.id, v ? Number(v) : null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-amber-300 focus:outline-none focus:border-amber-400"
                      >
                        <option value="">Rate 1–10</option>
                        {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            ★ {n}/10
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => void removeFromCollection(anime.id)}
                        title="Remove from collection"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
