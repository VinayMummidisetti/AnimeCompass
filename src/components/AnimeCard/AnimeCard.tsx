import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Eye, Heart, Sparkles, Star } from 'lucide-react';
import type { AnimeRecord } from '../../types/anime';
import { useAnime } from '../../context/AnimeContext';

interface AnimeCardProps {
  anime: AnimeRecord;
  similarityScore?: number; // 0-1
  reasonBadge?: string;
  viewMode?: 'grid' | 'list';
  lazyEnrich?: boolean;
}

const PALETTE_GRADIENTS = [
  'from-violet-900/90 via-indigo-950/95 to-slate-950',
  'from-sky-900/90 via-blue-950/95 to-slate-950',
  'from-fuchsia-900/85 via-purple-950/95 to-slate-950',
  'from-emerald-900/80 via-teal-950/95 to-slate-950',
  'from-rose-900/85 via-purple-950/95 to-slate-950',
  'from-indigo-900/90 via-violet-950/95 to-slate-950',
];

export const AnimeCard: React.FC<AnimeCardProps> = ({
  anime,
  similarityScore,
  reasonBadge,
  viewMode = 'grid',
  lazyEnrich = false,
}) => {
  const {
    collectionMap,
    jikanCache,
    toggleFavorite,
    setCollectionStatus,
    ensureJikanEnrichment,
  } = useAnime();

  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLDivElement | null>(null);
  const item = collectionMap.get(anime.id);
  const jikan = jikanCache[anime.id];
  const posterUrl = jikan?.largeImageUrl ?? jikan?.imageUrl ?? null;

  useEffect(() => {
    if (jikan) return;
    if (lazyEnrich) {
      void ensureJikanEnrichment(anime.id);
      return;
    }

    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void ensureJikanEnrichment(anime.id);
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lazyEnrich, jikan, anime.id, ensureJikanEnrichment]);

  const gradientClass = PALETTE_GRADIENTS[anime.id % PALETTE_GRADIENTS.length];
  const initials = anime.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  if (viewMode === 'list') {
    return (
      <div
        ref={cardRef}
        className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center transition-all duration-300"
      >
        <Link
          to={`/anime/${anime.id}`}
          className="w-20 h-28 rounded-xl overflow-hidden shrink-0 relative bg-slate-900 border border-white/10 block"
        >
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={anime.name}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${gradientClass} flex items-center justify-center`}>
              <span className="font-display font-bold text-xl text-white/80">{initials}</span>
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/anime/${anime.id}`}
              className="font-display font-semibold text-base sm:text-lg text-white hover:text-violet-300 transition truncate"
            >
              {anime.name}
            </Link>
            {anime.rating !== null && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/20">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {anime.rating.toFixed(2)}
              </span>
            )}
            {similarityScore !== undefined && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-200 border border-violet-400/30">
                <Sparkles className="w-3 h-3" />
                {Math.round(similarityScore * 100)}% Model Score
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400 mt-1">
            {anime.type} • {anime.episodes ? `${anime.episodes} eps` : 'Unknown eps'} •{' '}
            {anime.members.toLocaleString()} members
          </p>

          <div className="flex flex-wrap gap-1.5 mt-2">
            {anime.genres.slice(0, 5).map((g) => (
              <span
                key={g}
                className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10"
              >
                {g}
              </span>
            ))}
          </div>
          {reasonBadge && (
            <p className="text-xs text-sky-300/90 mt-2">{reasonBadge}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => toggleFavorite(anime.id)}
            className={`p-2 rounded-xl border transition ${
              item?.isFavorite
                ? 'bg-rose-500/20 border-rose-400/40 text-rose-300'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
            }`}
            title={item?.isFavorite ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Heart className={`w-4 h-4 ${item?.isFavorite ? 'fill-rose-400' : ''}`} />
          </button>
          <button
            onClick={() =>
              setCollectionStatus(anime.id, item?.status === 'watchlist' ? null : 'watchlist')
            }
            className={`p-2 rounded-xl border transition ${
              item?.status === 'watchlist'
                ? 'bg-sky-500/20 border-sky-400/40 text-sky-300'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
            }`}
            title="Toggle watch queue"
          >
            <Bookmark className={`w-4 h-4 ${item?.status === 'watchlist' ? 'fill-sky-400' : ''}`} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 ease-out group relative"
    >
      <Link to={`/anime/${anime.id}`} className="relative aspect-[3/4] overflow-hidden block">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={anime.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${gradientClass} p-4 pt-11 flex flex-col justify-between relative`}
          >
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.28),transparent_45%)]" />
            <div className="z-10 my-auto text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mb-2">
                <span className="font-display font-bold text-xl text-white">{initials}</span>
              </div>
              <p className="text-xs font-medium text-white/85 line-clamp-2 px-1">{anime.name}</p>
            </div>
            <div className="flex items-center justify-between text-[10px] text-white/50 font-mono z-10">
              <span>ID #{anime.id}</span>
              <span className="uppercase">{anime.type}</span>
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#090a12] via-transparent to-black/35" />

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
          {anime.rating !== null ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-black/70 backdrop-blur-md text-amber-300 border border-amber-400/25">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {anime.rating.toFixed(2)}
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[11px] bg-black/65 text-slate-300 border border-white/10">
              Unrated
            </span>
          )}

          {similarityScore !== undefined && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-violet-600/85 backdrop-blur-md text-white border border-violet-300/30">
              <Sparkles className="w-3 h-3" />
              {Math.round(similarityScore * 100)}%
            </span>
          )}
        </div>

        {/* Status pill if in collection */}
        {item?.status && (
          <div className="absolute bottom-2.5 left-2.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/80 text-white backdrop-blur-md">
              {item.status === 'completed' ? (
                <Check className="w-3 h-3" />
              ) : item.status === 'watching' ? (
                <Eye className="w-3 h-3" />
              ) : (
                <Bookmark className="w-3 h-3" />
              )}
              {item.status === 'watchlist'
                ? 'Watch Queue'
                : item.status === 'watching'
                ? 'Watching'
                : 'Completed'}
            </span>
          </div>
        )}
      </Link>

      {/* Quick actions */}
      <div className="absolute top-11 right-2.5 flex flex-col gap-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(anime.id);
          }}
          className={`p-1.5 rounded-full backdrop-blur-md border transition ${
            item?.isFavorite
              ? 'bg-rose-500/85 border-rose-300/40 text-white'
              : 'bg-black/60 border-white/15 text-slate-200 hover:bg-rose-500/70'
          }`}
          title="Favourite"
          aria-label="Toggle favourite"
        >
          <Heart className={`w-3.5 h-3.5 ${item?.isFavorite ? 'fill-white' : ''}`} />
        </button>
        <button
          onClick={(e) => {
            e.preventDefault();
            setCollectionStatus(anime.id, item?.status === 'watchlist' ? null : 'watchlist');
          }}
          className={`p-1.5 rounded-full backdrop-blur-md border transition ${
            item?.status === 'watchlist'
              ? 'bg-sky-500/85 border-sky-300/40 text-white'
              : 'bg-black/60 border-white/15 text-slate-200 hover:bg-sky-500/70'
          }`}
          title="Watch Queue"
          aria-label="Toggle watch queue"
        >
          <Bookmark className={`w-3.5 h-3.5 ${item?.status === 'watchlist' ? 'fill-white' : ''}`} />
        </button>
      </div>

      <div className="p-3.5 flex-1 flex flex-col">
        <Link
          to={`/anime/${anime.id}`}
          className="font-display font-semibold text-sm text-white hover:text-violet-300 transition line-clamp-2 leading-snug"
          title={anime.name}
        >
          {anime.name}
        </Link>

        <p className="text-[11px] text-slate-400 mt-1">
          {anime.type} • {anime.episodes ? `${anime.episodes} eps` : '? eps'}
        </p>

        <div className="flex flex-wrap gap-1 mt-2.5">
          {anime.genres.slice(0, 3).map((g) => (
            <span
              key={g}
              className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10 truncate max-w-[100px]"
            >
              {g}
            </span>
          ))}
        </div>

        {reasonBadge && (
          <p className="text-[11px] text-sky-300/90 mt-auto pt-2.5 line-clamp-2">{reasonBadge}</p>
        )}
      </div>
    </div>
  );
};
