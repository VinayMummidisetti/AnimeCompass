import {
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimeCard } from '../components/AnimeCard/AnimeCard';
import { SkeletonGrid } from '../components/LoadingStates/SkeletonCard';
import { useAnime } from '../context/AnimeContext';

type SortOption = 'popularity' | 'rating' | 'alphabetical';
type EpisodeFilter = 'all' | 'short' | 'medium' | 'long' | 'movie';

const PAGE_SIZE = 24;

export function Discover() {
  const { catalog, metadata, loading } = useAnime();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedGenres, setSelectedGenres] = useState<string[]>(() => {
    const g = searchParams.get('genre');
    return g ? [g] : [];
  });
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [minRating, setMinRating] = useState<number>(0);
  const [episodeFilter, setEpisodeFilter] = useState<EpisodeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>(() => {
    const s = searchParams.get('sort');
    if (s === 'rating' || s === 'alphabetical' || s === 'popularity') return s;
    return 'popularity';
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const q = searchParams.get('q');
    const g = searchParams.get('genre');
    if (q !== null) setQuery(q);
    if (g) setSelectedGenres([g]);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.filter((anime) => {
      if (q && !anime.name.toLowerCase().includes(q)) return false;
      if (selectedType !== 'ALL' && anime.type !== selectedType) return false;
      if (minRating > 0 && (anime.rating ?? 0) < minRating) return false;

      if (selectedGenres.length > 0) {
        const hasAll = selectedGenres.every((g) => anime.genres.includes(g));
        if (!hasAll) return false;
      }

      if (episodeFilter !== 'all') {
        if (episodeFilter === 'movie') {
          if (anime.type !== 'Movie' && anime.episodes !== 1) return false;
        } else if (anime.episodes === null) {
          return false;
        } else if (episodeFilter === 'short' && anime.episodes > 13) {
          return false;
        } else if (
          episodeFilter === 'medium' &&
          (anime.episodes < 14 || anime.episodes > 30)
        ) {
          return false;
        } else if (episodeFilter === 'long' && anime.episodes <= 30) {
          return false;
        }
      }

      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'rating') {
        return b.bayesianRating - a.bayesianRating;
      }
      if (sortBy === 'alphabetical') {
        return a.name.localeCompare(b.name);
      }
      return b.members - a.members;
    });

    return list;
  }, [
    catalog,
    query,
    selectedGenres,
    selectedType,
    minRating,
    episodeFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const toggleGenre = (genre: string) => {
    setPage(1);
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const clearAllFilters = () => {
    setQuery('');
    setSelectedGenres([]);
    setSelectedType('ALL');
    setMinRating(0);
    setEpisodeFilter('all');
    setSortBy('popularity');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white flex items-center gap-2.5">
            <SlidersHorizontal className="w-7 h-7 text-violet-400" />
            Anime Discovery
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore {catalog.length.toLocaleString()} cleaned anime entries with
            multi-genre filtering, Bayesian rating sort, and instant search.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-2.5 rounded-xl border transition ${
              viewMode === 'grid'
                ? 'bg-violet-500/25 border-violet-400 text-white'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-2.5 rounded-xl border transition ${
              viewMode === 'list'
                ? 'bg-violet-500/25 border-violet-400 text-white'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            aria-label="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by title..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-400"
            />
          </div>

          {/* Type */}
          <select
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setPage(1);
            }}
            aria-label="Anime type filter"
            className="px-3.5 py-2.5 rounded-xl bg-[#0d0e1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-400"
          >
            <option value="ALL">All Formats</option>
            {(metadata?.types ?? ['TV', 'Movie', 'OVA', 'ONA', 'Special']).map(
              (t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              )
            )}
          </select>

          {/* Episode filter */}
          <select
            value={episodeFilter}
            onChange={(e) => {
              setEpisodeFilter(e.target.value as EpisodeFilter);
              setPage(1);
            }}
            aria-label="Episode count filter"
            className="px-3.5 py-2.5 rounded-xl bg-[#0d0e1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-400"
          >
            <option value="all">Any Episode Count</option>
            <option value="short">Short (1–13 eps)</option>
            <option value="medium">Medium (14–30 eps)</option>
            <option value="long">Long (31+ eps)</option>
            <option value="movie">Movies / 1 ep</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setPage(1);
            }}
            aria-label="Sort order"
            className="px-3.5 py-2.5 rounded-xl bg-[#0d0e1a] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-400"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="alphabetical">Sort: Alphabetical (A–Z)</option>
          </select>
        </div>

        {/* Min Rating & Clear */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-violet-400" />
              Min Rating:
            </span>
            <input
              type="range"
              min={0}
              max={9}
              step={0.5}
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setPage(1);
              }}
              className="w-36 accent-violet-500"
            />
            <span className="text-xs font-semibold text-amber-300 w-12">
              {minRating === 0 ? 'Any' : `${minRating.toFixed(1)}+`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">
              Showing {filtered.length.toLocaleString()} results
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear All Filters
            </button>
          </div>
        </div>

        {/* Multi-Genre Selector */}
        {metadata && (
          <div>
            <div className="text-xs font-medium text-slate-400 mb-2">
              Multi-Genre Selection (matches all selected):
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
              {metadata.genres.map((genre) => {
                const active = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                      active
                        ? 'bg-violet-600/35 border-violet-400 text-white font-medium'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <SkeletonGrid count={12} />
      ) : paginated.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-3">
          <p className="text-lg font-display font-semibold text-white">
            No anime matched those filters
          </p>
          <p className="text-sm text-slate-400">
            Try removing one of your selected genres or lowering the minimum rating.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-violet-600 text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {paginated.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {paginated.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} viewMode="list" />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2 rounded-xl text-sm bg-white/5 border border-white/10 text-slate-200 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-slate-300 px-3">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2 rounded-xl text-sm bg-white/5 border border-white/10 text-slate-200 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
