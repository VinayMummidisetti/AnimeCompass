import type {
  AnimeRecord,
  CollectionItem,
  DatasetMetadata,
  EpisodeRangePreference,
  UserPreferences,
} from '../types/anime';

export interface UserTasteProfile {
  genreWeights: Record<string, number>;
  genreNorm: number;
  seedAnime: { anime: AnimeRecord; weight: number }[];
  preferredTypes: Set<string>;
  dislikedGenres: Set<string>;
  hasExplicitSignals: boolean;
  hasRatingHistory: boolean;
}

export function matchesEpisodeRange(
  anime: AnimeRecord,
  range: EpisodeRangePreference
): boolean {
  if (range === 'any') return true;
  if (range === 'movie') return anime.type === 'Movie' || anime.episodes === 1;
  if (anime.episodes === null) return true;
  if (range === 'short') return anime.episodes >= 1 && anime.episodes <= 13;
  if (range === 'medium') return anime.episodes >= 14 && anime.episodes <= 30;
  if (range === 'long') return anime.episodes > 30;
  return true;
}

export function buildUserTasteProfile(
  animeMap: Map<number, AnimeRecord>,
  collection: CollectionItem[],
  preferences: UserPreferences,
  metadata: DatasetMetadata
): UserTasteProfile {
  const genreWeights: Record<string, number> = {};
  const dislikedGenres = new Set(preferences.dislikedGenres);
  const seedAnime: { anime: AnimeRecord; weight: number }[] = [];
  let hasRatingHistory = false;

  // 1. Explicit favorite genres from user preferences / onboarding
  const baseGenreBoost = 1.6;
  for (const genre of preferences.favoriteGenres) {
    if (dislikedGenres.has(genre)) continue;
    const idf = metadata.genreIdf[genre] ?? 1.0;
    genreWeights[genre] = (genreWeights[genre] ?? 0) + baseGenreBoost * idf;
  }

  // 2. Signals from user's collection (favorites, ratings, watching, completed, watchlist)
  for (const item of collection) {
    const anime = animeMap.get(item.animeId);
    if (!anime) continue;

    let itemWeight = 0;
    if (item.userRating !== null) {
      hasRatingHistory = true;
      // Ratings >= 6 contribute positively; ratings <= 4 gently penalize
      if (item.userRating >= 6) {
        itemWeight += (item.userRating - 5) * 0.6; // 6 -> 0.6, 10 -> 3.0
      } else if (item.userRating <= 4) {
        itemWeight -= (5 - item.userRating) * 0.4;
      }
    }

    if (item.isFavorite) {
      itemWeight += 2.2;
    } else if (item.status === 'watching') {
      itemWeight += 1.0;
    } else if (item.status === 'completed' && item.userRating === null) {
      itemWeight += 0.9;
    } else if (item.status === 'watchlist') {
      itemWeight += 0.55;
    }

    if (itemWeight > 0) {
      seedAnime.push({ anime, weight: itemWeight });
    }

    if (itemWeight !== 0) {
      for (const genre of anime.genres) {
        if (dislikedGenres.has(genre) && itemWeight > 0) continue;
        const idf = metadata.genreIdf[genre] ?? 1.0;
        genreWeights[genre] = (genreWeights[genre] ?? 0) + itemWeight * idf;
      }
    }
  }

  // Clamp negative weights and compute L2 norm for cosine similarity
  let sumSq = 0;
  for (const genre of Object.keys(genreWeights)) {
    if (genreWeights[genre] <= 0 || dislikedGenres.has(genre)) {
      delete genreWeights[genre];
    } else {
      sumSq += genreWeights[genre] * genreWeights[genre];
    }
  }

  seedAnime.sort((a, b) => b.weight - a.weight);

  const preferredTypes = new Set(preferences.preferredTypes);
  const hasExplicitSignals =
    Object.keys(genreWeights).length > 0 || seedAnime.length > 0;

  return {
    genreWeights,
    genreNorm: Math.sqrt(sumSq),
    seedAnime: seedAnime.slice(0, 15),
    preferredTypes,
    dislikedGenres,
    hasExplicitSignals,
    hasRatingHistory,
  };
}

export function computeAnimeCosineSimilarity(
  genresA: string[],
  genresB: string[],
  genreIdf: Record<string, number>
): number {
  if (genresA.length === 0 || genresB.length === 0) return 0;
  const setB = new Set(genresB);
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const g of genresA) {
    const w = genreIdf[g] ?? 1.0;
    normA += w * w;
    if (setB.has(g)) {
      dot += w * w;
    }
  }
  for (const g of genresB) {
    const w = genreIdf[g] ?? 1.0;
    normB += w * w;
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function scoreContentSimilarity(
  candidate: AnimeRecord,
  profile: UserTasteProfile,
  metadata: DatasetMetadata,
  preferences: UserPreferences
): {
  score: number;
  matchedGenres: string[];
  similarToFavorites: { id: number; name: string; similarity: number }[];
} {
  if (!profile.hasExplicitSignals || profile.genreNorm === 0) {
    return { score: 0, matchedGenres: [], similarToFavorites: [] };
  }

  let dot = 0;
  let candNormSq = 0;
  const matchedGenres: string[] = [];

  for (const genre of candidate.genres) {
    const idf = metadata.genreIdf[genre] ?? 1.0;
    candNormSq += idf * idf;
    const userW = profile.genreWeights[genre];
    if (userW && userW > 0) {
      dot += userW * idf;
      matchedGenres.push(genre);
    }
  }

  const candNorm = Math.sqrt(candNormSq);
  let cosine = candNorm > 0 ? dot / (profile.genreNorm * candNorm) : 0;

  // Type affinity modifier
  if (profile.preferredTypes.size > 0) {
    if (profile.preferredTypes.has(candidate.type)) {
      cosine = Math.min(1, cosine * 1.12 + 0.05);
    } else {
      cosine *= 0.85;
    }
  }

  // Episode length affinity modifier
  if (!matchesEpisodeRange(candidate, preferences.episodeRange)) {
    cosine *= 0.72;
  }

  // Disliked genre penalty
  const hasDisliked = candidate.genres.some((g) => profile.dislikedGenres.has(g));
  if (hasDisliked) {
    cosine *= 0.25;
  }

  // Find most similar seed anime from user's favorites/high-rated items
  const similarToFavorites: { id: number; name: string; similarity: number }[] = [];
  for (const seed of profile.seedAnime.slice(0, 8)) {
    if (seed.anime.id === candidate.id) continue;
    const sim = computeAnimeCosineSimilarity(
      candidate.genres,
      seed.anime.genres,
      metadata.genreIdf
    );
    if (sim >= 0.42) {
      similarToFavorites.push({
        id: seed.anime.id,
        name: seed.anime.name,
        similarity: Number(sim.toFixed(3)),
      });
    }
  }
  similarToFavorites.sort((a, b) => b.similarity - a.similarity);

  return {
    score: Math.max(0, Math.min(1, cosine)),
    matchedGenres,
    similarToFavorites: similarToFavorites.slice(0, 3),
  };
}
