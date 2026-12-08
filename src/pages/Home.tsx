import {
  ArrowRight,
  Bookmark,
  Compass,
  Flame,
  Search,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimeCard } from '../components/AnimeCard/AnimeCard';
import { HeroCanvas3D } from '../components/HeroSection/HeroCanvas3D';
import { SkeletonGrid } from '../components/LoadingStates/SkeletonCard';
import { useAnime } from '../context/AnimeContext';
import { loadRecentlyViewed } from '../data/storage';
import type { AnimeRecord } from '../types/anime';

export function Home() {
  const {
    catalog,
    animeMap: catalogMap,
    metadata,
    recommendations,
    collectionMap,
    loading: isLoadingCatalog,
    preferences,
    setOnboardingOpen,
  } = useAnime();
  const openOnboarding = () => setOnboardingOpen(true);
  const recentlyViewedIds = useMemo(() => loadRecentlyViewed(), []);

  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();

  const featuredAnime = useMemo(() => {
    if (recommendations?.topPicks.length) {
      return recommendations.topPicks[0].anime;
    }
    return [...catalog].sort((a, b) => b.bayesianRating - a.bayesianRating)[0];
  }, [catalog, recommendations]);

  const trendingAnime = useMemo(() => {
    return [...catalog]
      .sort((a, b) => b.members - a.members)
      .slice(0, 6);
  }, [catalog]);

  const highestRatedAnime = useMemo(() => {
    return [...catalog]
      .filter((a) => a.rating !== null)
      .sort((a, b) => b.bayesianRating - a.bayesianRating)
      .slice(0, 6);
  }, [catalog]);

  const recommendedForYou = useMemo(() => {
    if (recommendations?.topPicks.length) {
      return recommendations.topPicks.slice(0, 6);
    }
    return [];
  }, [recommendations]);

  const popularGenres = useMemo(() => {
    if (!metadata) return [];
    return [...metadata.genres]
      .sort(
        (a, b) =>
          (metadata.genreCounts[b] ?? 0) - (metadata.genreCounts[a] ?? 0)
      )
      .slice(0, 12);
  }, [metadata]);

  const recentWatchlist = useMemo(() => {
    const list = Array.from(collectionMap.values())
      .filter((item) => item.status === 'watchlist' || item.status === 'watching')
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 6);
    return list
      .map((item) => catalogMap.get(item.animeId))
      .filter((a): a is AnimeRecord => Boolean(a));
  }, [collectionMap, catalogMap]);

  const continueDiscovering = useMemo(() => {
    if (recentlyViewedIds.length > 0) {
      return recentlyViewedIds
        .map((id: number) => catalogMap.get(id))
        .filter((a): a is AnimeRecord => Boolean(a))
        .slice(0, 6);
    }
    return [...catalog]
      .filter((a) => (a.rating ?? 0) >= 7.8 && a.members < 150000)
      .sort((a, b) => b.bayesianRating - a.bayesianRating)
      .slice(0, 6);
  }, [recentlyViewedIds, catalogMap, catalog]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (q) navigate(`/discover?q=${encodeURIComponent(q)}`);
    else navigate('/discover');
  };

  return (
    <div className="space-y-14 pb-16">
      {/* 1. Cinematic 3D Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#100d24] via-[#090913] to-[#06060b]">
        <HeroCanvas3D />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              AnimeCompass by Vny • Frontend Hybrid ML Engine
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              Discover Your Next{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-sky-400 bg-clip-text text-transparent">
                Obsession.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              {preferences.onboardingCompleted
                ? 'Welcome back to AnimeCompass. Your personal TF-IDF genre profile, Bayesian quality ranking, and collaborative signals are ready.'
                : 'Explore thousands of anime powered by client-side machine learning — zero servers, instant taste calibration, and transparent AI explanations.'}
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row gap-3 max-w-xl"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search by anime title (e.g. Steins;Gate, Cowboy Bebop)..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-400"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-violet-600 via-purple-600 to-sky-500 hover:brightness-110 text-white shadow-lg shadow-violet-600/30 transition-all flex items-center justify-center gap-2 shrink-0"
              >
                Discover Anime
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={openOnboarding}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white transition"
              >
                {preferences.onboardingCompleted
                  ? 'Recalibrate Taste Profile'
                  : 'Start 60s Taste Onboarding'}
              </button>
              <Link
                to="/recommendations"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-violet-300 hover:text-white transition flex items-center gap-1"
              >
                Open Personal Anime Intelligence
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* 2. Featured Anime Spotlight */}
          {featuredAnime && (
            <div className="lg:col-span-5">
              <div className="glass-panel rounded-3xl p-5 border border-violet-500/25 shadow-2xl relative overflow-hidden">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-300 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {recommendations?.topPicks.length
                    ? 'Top AI Spotlight For You'
                    : 'Highest Confidence Spotlight'}
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-32 shrink-0">
                    <AnimeCard anime={featuredAnime} lazyEnrich />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <Link
                      to={`/anime/${featuredAnime.id}`}
                      className="font-display font-bold text-xl text-white hover:text-violet-300 transition block line-clamp-2"
                    >
                      {featuredAnime.name}
                    </Link>
                    <div className="flex flex-wrap gap-1.5">
                      {featuredAnime.genres.slice(0, 4).map((g) => (
                        <span
                          key={g}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/10"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-slate-300">
                      {featuredAnime.type} •{' '}
                      {featuredAnime.episodes
                        ? `${featuredAnime.episodes} episodes`
                        : 'Episodes unknown'}{' '}
                      • {featuredAnime.members.toLocaleString()} members
                    </p>
                    <Link
                      to={`/anime/${featuredAnime.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white pt-1"
                    >
                      Inspect AI Match Breakdown
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        {/* 8. Popular Genres */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-violet-400" />
              Popular Genres
            </h2>
            <Link
              to="/discover"
              className="text-xs font-semibold text-violet-300 hover:text-white"
            >
              Browse All
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {popularGenres.map((genre) => (
              <Link
                key={genre}
                to={`/discover?genre=${encodeURIComponent(genre)}`}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-violet-500/20 border border-white/10 hover:border-violet-400/40 text-sm text-slate-200 hover:text-white transition-all flex items-center gap-2"
              >
                <span>{genre}</span>
                <span className="text-[11px] text-slate-400">
                  {metadata?.genreCounts[genre]}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Recommended For You */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-400" />
                Recommended For You
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {recommendations?.isColdStartFallback
                  ? 'Showing curated confidence-ranked anime — calibrate your taste to personalize.'
                  : 'Hybrid ML ranking combining content similarity, collaborative filtering, and Bayesian quality.'}
              </p>
            </div>
            <Link
              to="/recommendations"
              className="text-xs font-semibold text-sky-300 hover:text-white flex items-center gap-1"
            >
              Full Intelligence Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoadingCatalog ? (
            <SkeletonGrid count={6} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {recommendedForYou.map((rec) => (
                <AnimeCard
                  key={rec.anime.id}
                  anime={rec.anime}
                  similarityScore={rec.breakdown.hybridScore}
                  reasonBadge={rec.explanations[0]}
                  lazyEnrich
                />
              ))}
            </div>
          )}
        </section>

        {/* 5. Trending Anime */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-rose-400" />
              Trending Anime
            </h2>
            <Link
              to="/discover?sort=popularity"
              className="text-xs font-semibold text-violet-300 hover:text-white"
            >
              See All
            </Link>
          </div>
          {isLoadingCatalog ? (
            <SkeletonGrid count={6} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {trendingAnime.map((a) => (
                <AnimeCard key={a.id} anime={a} lazyEnrich />
              ))}
            </div>
          )}
        </section>

        {/* 6. Highest-Rated Anime */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" />
              Highest-Rated Anime
            </h2>
            <Link
              to="/discover?sort=rating"
              className="text-xs font-semibold text-violet-300 hover:text-white"
            >
              See All
            </Link>
          </div>
          {isLoadingCatalog ? (
            <SkeletonGrid count={6} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {highestRatedAnime.map((a) => (
                <AnimeCard key={a.id} anime={a} />
              ))}
            </div>
          )}
        </section>

        {/* 9. Recently Added to Your Watchlist */}
        {recentWatchlist.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-sky-400" />
                Recently Added to Your Watchlist
              </h2>
              <Link
                to="/collection"
                className="text-xs font-semibold text-sky-300 hover:text-white"
              >
                Manage Collection
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentWatchlist.map((a) => (
                <AnimeCard key={a.id} anime={a} />
              ))}
            </div>
          </section>
        )}

        {/* 10. Continue Discovering */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              {recentlyViewedIds.length > 0
                ? 'Continue Discovering'
                : 'Hidden Gems to Explore'}
            </h2>
            <Link
              to="/discover"
              className="text-xs font-semibold text-violet-300 hover:text-white"
            >
              Explore Catalog
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {continueDiscovering.map((a) => (
              <AnimeCard key={a.id} anime={a} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
