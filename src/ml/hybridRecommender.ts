import type {
  AnimeRecord,
  CollabNeighborMap,
  CollectionItem,
  DatasetMetadata,
  RecommendationItem,
  RecommendationSections,
  TasteAnalytics,
  UserPreferences,
} from '../types/anime';
import { buildCollaborativeScoreMap } from './collaborative';
import {
  buildUserTasteProfile,
  scoreContentSimilarity,
  type UserTasteProfile,
} from './contentBased';

function normalizeWeights(
  preferences: UserPreferences,
  collabActive: boolean
): { content: number; collaborative: number; rating: number; popularity: number } {
  const raw = preferences.weights;
  const content = Math.max(0, raw.content);
  const collaborative = collabActive ? Math.max(0, raw.collaborative) : 0;
  const rating = Math.max(0, raw.rating);
  const popularity = Math.max(0, raw.popularity);

  const sum = content + collaborative + rating + popularity;
  if (sum <= 0) {
    return collabActive
      ? { content: 0.45, collaborative: 0.35, rating: 0.15, popularity: 0.05 }
      : { content: 0.68, collaborative: 0, rating: 0.24, popularity: 0.08 };
  }

  return {
    content: content / sum,
    collaborative: collaborative / sum,
    rating: rating / sum,
    popularity: popularity / sum,
  };
}

function buildExplanations(
  anime: AnimeRecord,
  matchedGenres: string[],
  similarToFavorites: { id: number; name: string; similarity: number }[],
  collabSourceCount: number,
  ratingScore: number,
  isHiddenGem: boolean,
  isColdStartFallback: boolean
): string[] {
  const explanations: string[] = [];

  if (matchedGenres.length > 0) {
    const preview = matchedGenres.slice(0, 3).join(', ');
    explanations.push(`Matches your preferred genres: ${preview}`);
  }

  if (similarToFavorites.length > 0) {
    const topSeed = similarToFavorites[0];
    const pct = Math.round(topSeed.similarity * 100);
    explanations.push(
      `Shares ${pct}% genre-vector similarity with ${topSeed.name}`
    );
  }

  if (collabSourceCount > 0) {
    explanations.push(
      `Enjoyed by viewers with similar rating patterns across ${collabSourceCount} ${
        collabSourceCount === 1 ? 'title' : 'titles'
      } in your list`
    );
  }

  if (isHiddenGem && anime.rating !== null) {
    explanations.push(
      `High Bayesian quality (${anime.rating.toFixed(2)}★) with lower mainstream exposure`
    );
  } else if (ratingScore >= 0.78 && anime.rating !== null) {
    explanations.push(
      `Strong confidence-adjusted community score (${anime.rating.toFixed(2)}★)`
    );
  }

  if (isColdStartFallback && explanations.length === 0) {
    explanations.push(
      `Curated high-confidence discovery (${(anime.rating ?? anime.bayesianRating).toFixed(2)}★)`
    );
  }

  return explanations;
}

function selectWithDiversity(
  items: RecommendationItem[],
  limit: number,
  diversity: number,
  usedIds: Set<number>,
  seedOffset: number
): RecommendationItem[] {
  const pool = items.filter((item) => !usedIds.has(item.anime.id));
  if (pool.length === 0) return [];

  // Higher diversity introduces controlled rotation/genre spread among top candidates
  const chosen: RecommendationItem[] = [];
  const genreCounts = new Map<string, number>();

  // Deterministic slight rotation on refresh
  const windowSize = Math.min(pool.length, Math.max(limit * 3, 24));
  const candidates = pool.slice(0, windowSize);

  while (chosen.length < limit && candidates.length > 0) {
    let bestIdx = 0;
    let bestAdjusted = -Infinity;

    for (let i = 0; i < candidates.length; i++) {
      const cand = candidates[i];
      let redundancyPenalty = 0;
      for (const g of cand.anime.genres) {
        redundancyPenalty += (genreCounts.get(g) ?? 0) * 0.08 * (0.4 + diversity);
      }
      // Subtle deterministic jitter when seedOffset > 0
      const jitter =
        seedOffset > 0
          ? (((cand.anime.id * 2654435761 + seedOffset * 97) % 100) / 100) *
            (0.04 + diversity * 0.12)
          : 0;

      const adjusted = cand.breakdown.hybridScore - redundancyPenalty + jitter;
      if (adjusted > bestAdjusted) {
        bestAdjusted = adjusted;
        bestIdx = i;
      }
    }

    const [picked] = candidates.splice(bestIdx, 1);
    chosen.push(picked);
    usedIds.add(picked.anime.id);
    for (const g of picked.anime.genres) {
      genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
    }
  }

  return chosen;
}

export function computeHybridRecommendations(
  catalog: AnimeRecord[],
  metadata: DatasetMetadata,
  collection: CollectionItem[],
  preferences: UserPreferences,
  collabNeighbors: CollabNeighborMap | null,
  refreshSeed = 0
): RecommendationSections {
  const animeMap = new Map<number, AnimeRecord>(catalog.map((a) => [a.id, a]));
  const excludedIds = new Set<number>(collection.map((c) => c.animeId));

  const profile: UserTasteProfile = buildUserTasteProfile(
    animeMap,
    collection,
    preferences,
    metadata
  );

  const collabActive = Boolean(
    collabNeighbors && Object.keys(collabNeighbors).length > 0
  );
  const collabScores = buildCollaborativeScoreMap(collection, collabNeighbors);
  const hasCollabMatches = collabScores.size > 0;
  const weights = normalizeWeights(preferences, hasCollabMatches);

  const isColdStartFallback = !profile.hasExplicitSignals;

  const scoredAll: RecommendationItem[] = [];

  for (const anime of catalog) {
    if (excludedIds.has(anime.id)) continue;
    if (anime.rating !== null && anime.rating < preferences.minRating) continue;

    // Rating normalized cleanly from [5.0 .. 9.5] -> [0 .. 1]
    const ratingScore = Math.max(
      0,
      Math.min(1, (anime.bayesianRating - 5.0) / 4.5)
    );
    const popularityScore = Math.max(0, Math.min(1, anime.popularityNorm));

    const content = scoreContentSimilarity(
      anime,
      profile,
      metadata,
      preferences
    );
    const collab = collabScores.get(anime.id);
    const collaborativeScore = collab ? collab.score : 0;

    const hybridScore = isColdStartFallback
      ? ratingScore * 0.8 + popularityScore * 0.2
      : content.score * weights.content +
        collaborativeScore * weights.collaborative +
        ratingScore * weights.rating +
        popularityScore * weights.popularity;

    const isHiddenGem =
      anime.bayesianRating >= 7.5 &&
      anime.members > 0 &&
      anime.members < 65000 &&
      !profile.dislikedGenres.has(anime.genres[0] ?? '');

    const explanations = buildExplanations(
      anime,
      content.matchedGenres,
      content.similarToFavorites,
      collab?.sourceCount ?? 0,
      ratingScore,
      isHiddenGem,
      isColdStartFallback
    );

    scoredAll.push({
      anime,
      breakdown: {
        contentScore: Number(content.score.toFixed(4)),
        collaborativeScore: Number(collaborativeScore.toFixed(4)),
        ratingScore: Number(ratingScore.toFixed(4)),
        popularityScore: Number(popularityScore.toFixed(4)),
        hybridScore: Number(Math.max(0, Math.min(1, hybridScore)).toFixed(4)),
      },
      matchedGenres: content.matchedGenres,
      similarToFavorites: content.similarToFavorites,
      collabSourceCount: collab?.sourceCount ?? 0,
      explanations,
      categoryTag: isColdStartFallback ? 'curated-discovery' : 'best-match',
    });
  }

  scoredAll.sort((a, b) => b.breakdown.hybridScore - a.breakdown.hybridScore);

  const usedGlobal = new Set<number>();

  // 1. Top Picks
  const topPicks = selectWithDiversity(
    scoredAll,
    12,
    preferences.diversity,
    usedGlobal,
    refreshSeed
  );

  // 2. Best Genre Matches
  const genreMatchPool = [...scoredAll]
    .filter((r) => r.matchedGenres.length > 0)
    .sort((a, b) => b.breakdown.contentScore - a.breakdown.contentScore)
    .map((r) => ({ ...r, categoryTag: 'genre-match' as const }));
  const bestGenreMatches = selectWithDiversity(
    genreMatchPool,
    8,
    preferences.diversity * 0.6,
    new Set(topPicks.map((p) => p.anime.id)),
    refreshSeed + 1
  );

  // 3. Similar to Favourites
  const similarPool = [...scoredAll]
    .filter((r) => r.similarToFavorites.length > 0)
    .sort(
      (a, b) =>
        (b.similarToFavorites[0]?.similarity ?? 0) -
        (a.similarToFavorites[0]?.similarity ?? 0)
    )
    .map((r) => ({ ...r, categoryTag: 'similar-favorite' as const }));
  const similarToFavorites = selectWithDiversity(
    similarPool,
    8,
    0.2,
    new Set(topPicks.map((p) => p.anime.id)),
    refreshSeed + 2
  );

  // 4. Highly Rated Discoveries
  const highRatedPool = [...scoredAll]
    .sort((a, b) => b.anime.bayesianRating - a.anime.bayesianRating)
    .slice(0, 40)
    .map((r) => ({ ...r, categoryTag: 'curated-discovery' as const }));
  const highlyRatedDiscoveries = selectWithDiversity(
    highRatedPool,
    8,
    0.35,
    new Set(),
    refreshSeed + 3
  );

  // 5. Based on Rating History (Collaborative + Rated Seed Affinity)
  const ratingHistoryPool = [...scoredAll]
    .filter(
      (r) =>
        r.collabSourceCount > 0 ||
        (profile.hasRatingHistory && r.breakdown.contentScore > 0.3)
    )
    .sort((a, b) => {
      const scoreA = a.breakdown.collaborativeScore * 1.4 + a.breakdown.contentScore;
      const scoreB = b.breakdown.collaborativeScore * 1.4 + b.breakdown.contentScore;
      return scoreB - scoreA;
    })
    .map((r) => ({ ...r, categoryTag: 'rating-history' as const }));
  const basedOnRatingHistory = selectWithDiversity(
    ratingHistoryPool,
    8,
    0.25,
    new Set(),
    refreshSeed + 4
  );

  // 6. Hidden Gems
  const hiddenGemPool = [...scoredAll]
    .filter(
      (r) =>
        r.anime.bayesianRating >= 7.35 &&
        r.anime.members > 500 &&
        r.anime.members < 65000
    )
    .sort(
      (a, b) =>
        b.breakdown.ratingScore * 0.65 +
        b.breakdown.contentScore * 0.35 -
        (a.breakdown.ratingScore * 0.65 + a.breakdown.contentScore * 0.35)
    )
    .map((r) => ({ ...r, categoryTag: 'hidden-gem' as const }));
  const hiddenGems = selectWithDiversity(
    hiddenGemPool,
    8,
    0.4,
    new Set(),
    refreshSeed + 5
  );

  // 7. New Genre Exploration (high quality titles in genres the user hasn't explored yet)
  const knownGenres = new Set(Object.keys(profile.genreWeights));
  const explorationPool = [...scoredAll]
    .filter(
      (r) =>
        r.anime.bayesianRating >= 7.5 &&
        !r.anime.genres.some((g) => profile.dislikedGenres.has(g)) &&
        r.anime.genres.some((g) => !knownGenres.has(g))
    )
    .sort((a, b) => b.anime.bayesianRating - a.anime.bayesianRating)
    .map((r) => ({
      ...r,
      categoryTag: 'new-genre' as const,
      explanations: [
        `Introduces ${r.anime.genres
          .filter((g) => !knownGenres.has(g))
          .slice(0, 2)
          .join(', ')} with ${r.anime.bayesianRating.toFixed(2)}★ confidence score`,
        ...r.explanations.slice(0, 1),
      ],
    }));
  const newGenreExploration = selectWithDiversity(
    explorationPool,
    8,
    0.55,
    new Set(),
    refreshSeed + 6
  );

  return {
    topPicks,
    bestGenreMatches,
    similarToFavorites,
    highlyRatedDiscoveries,
    basedOnRatingHistory,
    hiddenGems,
    newGenreExploration,
    isColdStartFallback,
    collabActive,
    computedAt: Date.now(),
  };
}

export function computeTasteAnalytics(
  catalog: AnimeRecord[],
  metadata: DatasetMetadata,
  collection: CollectionItem[],
  preferences: UserPreferences
): TasteAnalytics {
  const animeMap = new Map<number, AnimeRecord>(catalog.map((a) => [a.id, a]));
  const profile = buildUserTasteProfile(animeMap, collection, preferences, metadata);

  const genreCounts = new Map<string, number>();
  const genreRatingSums = new Map<string, { sum: number; count: number }>();
  const typeCounts = new Map<string, number>();
  const ratingBuckets = new Map<number, number>();

  for (let r = 1; r <= 10; r++) {
    ratingBuckets.set(r, 0);
  }

  let userRatingSum = 0;
  let userRatingCount = 0;

  for (const item of collection) {
    const anime = animeMap.get(item.animeId);
    if (!anime) continue;

    typeCounts.set(anime.type, (typeCounts.get(anime.type) ?? 0) + 1);

    for (const genre of anime.genres) {
      genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
      if (item.userRating !== null) {
        const current = genreRatingSums.get(genre) ?? { sum: 0, count: 0 };
        current.sum += item.userRating;
        current.count += 1;
        genreRatingSums.set(genre, current);
      }
    }

    if (item.userRating !== null) {
      const bucket = Math.max(1, Math.min(10, Math.round(item.userRating)));
      ratingBuckets.set(bucket, (ratingBuckets.get(bucket) ?? 0) + 1);
      userRatingSum += item.userRating;
      userRatingCount += 1;
    }
  }

  const maxWeight = Math.max(1, ...Object.values(profile.genreWeights));
  const topGenres = Object.entries(profile.genreWeights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([genre, weight]) => {
      const gr = genreRatingSums.get(genre);
      return {
        genre,
        weight: Number(((weight / maxWeight) * 100).toFixed(1)),
        count: genreCounts.get(genre) ?? 0,
        avgUserRating: gr ? Number((gr.sum / gr.count).toFixed(1)) : null,
      };
    });

  const ratingDistribution = Array.from(ratingBuckets.entries()).map(
    ([bucket, count]) => ({
      bucket: `${bucket}★`,
      count,
    })
  );

  const typeDistribution = Array.from(typeCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  const preferenceRadar = topGenres.slice(0, 6).map((g) => ({
    subject: g.genre,
    score: g.weight,
    fullMark: 100,
  }));

  return {
    topGenres,
    ratingDistribution,
    typeDistribution,
    preferenceRadar,
    totalInteractions: collection.length,
    averageUserRating:
      userRatingCount > 0
        ? Number((userRatingSum / userRatingCount).toFixed(2))
        : null,
    dominantType: typeDistribution[0]?.name ?? null,
  };
}
