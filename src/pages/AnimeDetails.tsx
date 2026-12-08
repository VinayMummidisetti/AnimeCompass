import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  Film,
  Heart,
  Layers,
  Minus,
  Plus,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimeCard } from '../components/AnimeCard/AnimeCard';
import { useAnime } from '../context/AnimeContext';
import { computeAnimeCosineSimilarity, buildUserTasteProfile, scoreContentSimilarity } from '../ml/contentBased';
import { scoreCollaborativeItem } from '../ml/collaborative';
import { addRecentlyViewed } from '../data/storage';
import type { CollectionStatus } from '../types/anime';

export function AnimeDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const animeId = Number(id);

  const {
    catalog,
    animeMap: catalogMap,
    metadata,
    collabNeighbors: collabIndex,
    collectionMap,
    preferences,
    jikanCache: jikanMap,
    ensureJikanEnrichment,
    toggleFavorite: toggleFavourite,
    setCollectionStatus,
    setUserRating,
    setEpisodesWatched,
  } = useAnime();

  const anime = catalogMap.get(animeId);
  const item = collectionMap.get(animeId);
  const jikan = jikanMap[animeId];

  useEffect(() => {
    if (anime) {
      addRecentlyViewed(anime.id);
      void ensureJikanEnrichment(anime.id);
    }
  }, [anime, ensureJikanEnrichment]);

  // Substantiated "Why You Might Like This Anime" calculation
  const explanation = useMemo(() => {
    if (!anime || !metadata) return null;
    const collectionList = Array.from(collectionMap.values());
    const profile = buildUserTasteProfile(
      catalogMap,
      collectionList,
      preferences,
      metadata
    );

    const content = scoreContentSimilarity(anime, profile, metadata, preferences);
    const collab = scoreCollaborativeItem(anime.id, collectionList, collabIndex);

    const reasons: string[] = [];
    if (content.matchedGenres.length > 0) {
      reasons.push(
        `Matches your preferred genres: ${content.matchedGenres.slice(0, 4).join(', ')} (content similarity ${Math.round(content.score * 100)}%).`
      );
    }
    if (content.similarToFavorites.length > 0) {
      const top = content.similarToFavorites[0];
      reasons.push(
        `Shares ${Math.round(top.similarity * 100)}% genre profile overlap with your favourite "${top.name}".`
      );
    }
    if (collab.score > 0 && collab.sourceIds.length > 0) {
      const sourceNames = collab.sourceIds
        .map((sid: number) => catalogMap.get(sid)?.name)
        .filter(Boolean)
        .slice(0, 2);
      reasons.push(
        `Highly rated by ${collab.totalCommonUsers.toLocaleString()} community users who also enjoyed ${sourceNames.join(' & ')}.`
      );
    }
    if (anime.rating !== null && anime.rating >= 7.8) {
      reasons.push(
        `Strong community score of ${anime.rating.toFixed(2)} across ${anime.members.toLocaleString()} members.`
      );
    }

    if (reasons.length === 0) {
      reasons.push(
        `Selected based on its ${anime.type} format and ${anime.genres.slice(0, 3).join(', ')} genre profile.`
      );
    }

    return { content, collab, reasons };
  }, [anime, metadata, collectionMap, catalogMap, preferences, collabIndex]);

  const similarAnime = useMemo(() => {
    if (!anime || !metadata) return [];
    return catalog
      .filter((other) => other.id !== anime.id)
      .map((other) => ({
        anime: other,
        sim: computeAnimeCosineSimilarity(
          anime.genres,
          other.genres,
          metadata.genreIdf
        ),
      }))
      .filter((x) => x.sim > 0.35)
      .sort((a, b) => {
        if (Math.abs(b.sim - a.sim) > 0.08) return b.sim - a.sim;
        return b.anime.bayesianRating - a.anime.bayesianRating;
      })
      .slice(0, 6);
  }, [anime, catalog, metadata]);

  if (!anime) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">
          Anime Not Found
        </h1>
        <p className="text-slate-400 text-sm">
          No record with ID #{id} exists in the loaded dataset.
        </p>
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Discovery
        </Link>
      </div>
    );
  }

  const poster = jikan?.largeImageUrl ?? jikan?.imageUrl ?? null;
  const statusButtons: { value: CollectionStatus; label: string; icon: typeof Bookmark }[] = [
    { value: 'watchlist', label: 'Watch Queue', icon: Bookmark },
    { value: 'watching', label: 'Watching', icon: Eye },
    { value: 'completed', label: 'Completed', icon: CheckCircle2 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Main Details Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Poster */}
        <div className="md:col-span-4 lg:col-span-3">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-br from-violet-900/60 via-indigo-950 to-slate-950 flex items-center justify-center">
            {poster ? (
              <img
                src={poster}
                alt={anime.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-6 text-center space-y-2">
                <Film className="w-12 h-12 text-violet-300 mx-auto opacity-80" />
                <div className="font-display font-bold text-lg text-white">
                  {anime.name}
                </div>
                <div className="text-xs text-slate-400">
                  {anime.type} • ID #{anime.id}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Metadata & Controls */}
        <div className="md:col-span-8 lg:col-span-9 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 font-semibold">
                {anime.type}
              </span>
              {jikan?.year && <span>{jikan.year}</span>}
              {jikan?.studios.length ? (
                <span>• {jikan.studios.join(', ')}</span>
              ) : null}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              {anime.name}
            </h1>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400" /> Community Rating
              </div>
              <div className="font-display text-xl font-bold text-white mt-1">
                {anime.rating !== null ? anime.rating.toFixed(2) : 'N/A'}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-sky-400" /> Episodes
              </div>
              <div className="font-display text-xl font-bold text-white mt-1">
                {anime.episodes ?? 'Unknown'}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-emerald-400" /> Members
              </div>
              <div className="font-display text-xl font-bold text-white mt-1">
                {anime.members.toLocaleString()}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" /> Bayesian Score
              </div>
              <div className="font-display text-xl font-bold text-white mt-1">
                {anime.bayesianRating.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Genres */}
          <div className="flex flex-wrap gap-2">
            {anime.genres.map((g: string) => (
              <Link
                key={g}
                to={`/discover?genre=${encodeURIComponent(g)}`}
                className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 hover:bg-violet-500/20 border border-white/10 text-slate-200 transition"
              >
                {g}
              </Link>
            ))}
          </div>

          {/* Synopsis (only if Jikan returned one; never fabricated) */}
          {jikan?.synopsis && (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Synopsis (via Jikan)
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {jikan.synopsis}
              </p>
            </div>
          )}

          {/* Collection Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void toggleFavourite(anime.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition flex items-center gap-2 ${
                item?.isFavorite
                  ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                  : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  item?.isFavorite ? 'fill-rose-400 text-rose-400' : ''
                }`}
              />
              {item?.isFavorite ? 'Favourited' : 'Add to Favourites'}
            </button>

            {statusButtons.map(({ value, label, icon: Icon }) => {
              const active = item?.status === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    void setCollectionStatus(anime.id, active ? null : value)
                  }
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition flex items-center gap-2 ${
                    active
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                      : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Personal Rating & Episode Tracker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div>
              <div className="text-xs font-medium text-slate-300 mb-2">
                Your Personal Rating (1–10):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      void setUserRating(
                        anime.id,
                        item?.userRating === val ? null : val
                      )
                    }
                    className={`w-8 h-8 rounded-lg text-xs font-bold border transition ${
                      item?.userRating === val
                        ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-300 mb-2">
                Episodes Watched:
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    void setEpisodesWatched(
                      anime.id,
                      Math.max(0, (item?.episodesWatched ?? 0) - 1)
                    )
                  }
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10"
                  aria-label="Decrease watched episodes"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-display font-bold text-lg text-white min-w-[4rem] text-center">
                  {item?.episodesWatched ?? 0}
                  {anime.episodes ? ` / ${anime.episodes}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    void setEpisodesWatched(
                      anime.id,
                      (item?.episodesWatched ?? 0) + 1
                    )
                  }
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10"
                  aria-label="Increase watched episodes"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Why You Might Like This Anime */}
      {explanation && (
        <section className="glass-panel rounded-3xl p-6 border border-violet-500/25 space-y-4">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-400" />
            Why You Might Like This Anime
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {explanation.reasons.map((r, i) => (
              <div
                key={i}
                className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm text-slate-200 flex items-start gap-2.5"
              >
                <span className="w-2 h-2 rounded-full bg-violet-400 mt-1.5 shrink-0" />
                <span>{r}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Similar Anime */}
      {similarAnime.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-5">
            Similar Anime (Genre Cosine Match)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {similarAnime.map(({ anime: simAnime, sim }) => (
              <AnimeCard
                key={simAnime.id}
                anime={simAnime}
                similarityScore={sim}
                reasonBadge={`${Math.round(sim * 100)}% genre overlap`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
