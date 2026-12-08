import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Search, Sparkles, Star, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAnime } from '../../context/AnimeContext';
import type { EpisodeRangePreference } from '../../types/anime';

export function OnboardingModal() {
  const {
    onboardingOpen,
    setOnboardingOpen,
    metadata,
    catalog,
    preferences,
    updatePreferences,
    collectionMap,
    toggleFavorite,
    setUserRating,
    refreshRecommendations,
    pushToast,
  } = useAnime();

  const [step, setStep] = useState(0);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    preferences.favoriteGenres
  );
  const [selectedAnimeIds, setSelectedAnimeIds] = useState<number[]>(() => {
    const favs: number[] = [];
    collectionMap.forEach((item) => {
      if (item.isFavorite) favs.push(item.animeId);
    });
    return favs;
  });
  const [animeQuery, setAnimeQuery] = useState('');
  const [preferredTypes, setPreferredTypes] = useState<string[]>(
    preferences.preferredTypes
  );
  const [episodeRange, setEpisodeRange] = useState<EpisodeRangePreference>(
    preferences.episodeRange
  );

  const popularGenres = useMemo(() => {
    if (!metadata) return [];
    return [...metadata.genres]
      .sort(
        (a, b) =>
          (metadata.genreCounts[b] ?? 0) - (metadata.genreCounts[a] ?? 0)
      )
      .slice(0, 24);
  }, [metadata]);

  const candidateAnime = useMemo(() => {
    const q = animeQuery.trim().toLowerCase();
    const list = catalog.filter((a) => {
      if (q) return a.name.toLowerCase().includes(q);
      if (selectedGenres.length > 0) {
        return a.genres.some((g) => selectedGenres.includes(g));
      }
      return true;
    });
    return [...list]
      .sort((a, b) => b.members - a.members)
      .slice(0, 36);
  }, [catalog, animeQuery, selectedGenres]);

  const selectedAnimeObjects = useMemo(() => {
    const map = new Map(catalog.map((a) => [a.id, a]));
    return selectedAnimeIds
      .map((id) => map.get(id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [catalog, selectedAnimeIds]);

  if (!onboardingOpen) return null;

  const toggleGenre = (g: string) => {
    setSelectedGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const toggleAnime = (id: number) => {
    setSelectedAnimeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleType = (t: string) => {
    setPreferredTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const handleFinish = async () => {
    // Sync favourite anime selections to collection
    for (const id of selectedAnimeIds) {
      if (!collectionMap.get(id)?.isFavorite) {
        await toggleFavorite(id);
      }
    }

    updatePreferences({
      favoriteGenres: selectedGenres,
      preferredTypes,
      episodeRange,
      onboardingCompleted: true,
    });

    setOnboardingOpen(false);
    refreshRecommendations();
    pushToast({
      tone: 'success',
      title: 'Personal Taste Profile Built',
      description: `Configured ${selectedGenres.length} genres and ${selectedAnimeIds.length} seed anime.`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97 }}
          className="glass-panel w-full max-w-3xl rounded-3xl border border-violet-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-violet-300 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Cold-Start Taste Calibration • Step {step + 1} of 4
              </div>
              <h2 className="font-display text-xl font-bold text-white mt-1">
                {step === 0 && 'Pick Your Favourite Genres'}
                {step === 1 && 'Select 5–10 Anime You Enjoy'}
                {step === 2 && 'Quick-Rate Your Selections (Optional)'}
                {step === 3 && 'Format & Episode Length'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                updatePreferences({ onboardingCompleted: true });
                setOnboardingOpen(false);
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
              aria-label="Close onboarding"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            {step === 0 && (
              <>
                <p className="text-sm text-slate-300">
                  Choose genres you gravitate toward. Our TF-IDF genre model uses
                  these to initialize your taste vector.
                </p>
                <div className="flex flex-wrap gap-2">
                  {popularGenres.map((genre) => {
                    const active = selectedGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => toggleGenre(genre)}
                        className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 ${
                          active
                            ? 'bg-violet-600/30 border-violet-400 text-white shadow-sm shadow-violet-500/20'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-violet-300" />}
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-slate-300">
                    Select anime you like ({selectedAnimeIds.length} selected —
                    aim for 5–10 for strongest cosine & collaborative matches).
                  </p>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={animeQuery}
                      onChange={(e) => setAnimeQuery(e.target.value)}
                      placeholder="Filter anime..."
                      className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {candidateAnime.map((a) => {
                    const active = selectedAnimeIds.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => toggleAnime(a.id)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-violet-600/25 border-violet-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">
                            {a.name}
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            {a.type} • {a.genres.slice(0, 3).join(', ')}
                          </div>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-violet-500 text-white'
                              : 'bg-white/10 text-slate-400'
                          }`}
                        >
                          {active ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <span className="text-xs">+</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <p className="text-sm text-slate-300">
                  Rate any of your selected anime (1–10) to sharpen both content
                  weighting and item-item collaborative recommendations.
                </p>
                {selectedAnimeObjects.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center text-sm text-slate-400">
                    No anime selected in the previous step. You can go back to
                    pick some, or continue to format preferences.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {selectedAnimeObjects.map((a) => {
                      const currentRating =
                        collectionMap.get(a.id)?.userRating ?? null;
                      return (
                        <div
                          key={a.id}
                          className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              {a.name}
                            </div>
                            <div className="text-xs text-slate-400">
                              {a.genres.slice(0, 3).join(', ')}
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {[6, 7, 8, 9, 10].map((val) => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => void setUserRating(a.id, val)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1 ${
                                  currentRating === val
                                    ? 'bg-amber-500/25 border-amber-400 text-amber-300'
                                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                                }`}
                              >
                                <Star className="w-3 h-3 fill-current" />
                                {val}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    Preferred Anime Formats
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(metadata?.types ?? ['TV', 'Movie', 'OVA', 'ONA', 'Special']).map(
                      (t) => {
                        const active = preferredTypes.includes(t);
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => toggleType(t)}
                            className={`px-3.5 py-2 rounded-xl text-sm border transition-all ${
                              active
                                ? 'bg-sky-500/25 border-sky-400 text-white'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    Preferred Episode Length
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(
                      [
                        ['any', 'Any Length'],
                        ['short', 'Short (1–13)'],
                        ['medium', 'Medium (14–30)'],
                        ['long', 'Long (31+)'],
                        ['movie', 'Movies / 1 ep'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setEpisodeRange(val)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                          episodeRange === val
                            ? 'bg-violet-600/30 border-violet-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-white/5 border border-white/10 text-slate-300 hover:text-white disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white flex items-center gap-1"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleFinish()}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 via-purple-600 to-sky-500 text-white flex items-center gap-1.5 shadow-lg shadow-violet-600/25"
              >
                <Sparkles className="w-4 h-4" />
                Generate Recommendations
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
