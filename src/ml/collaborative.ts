import type { CollabNeighborMap, CollectionItem } from '../types/anime';

export interface CollabCandidateAccumulator {
  weightedSimSum: number;
  weightTotal: number;
  sourceCount: number;
  topSourceId: number | null;
  topSourceSim: number;
}

/**
 * Computes sparse item-item collaborative filtering scores for all candidate anime
 * using precomputed neighbor lists: neighbors[seedAnimeId] = [[neighborId, sim, commonUsers], ...].
 */
export function buildCollaborativeScoreMap(
  collection: CollectionItem[],
  collabNeighbors: CollabNeighborMap | null
): Map<number, { score: number; sourceCount: number }> {
  const result = new Map<number, { score: number; sourceCount: number }>();
  if (!collabNeighbors || collection.length === 0) {
    return result;
  }

  const accumulators = new Map<number, CollabCandidateAccumulator>();

  for (const item of collection) {
    let seedSignal = 0;
    if (item.userRating !== null) {
      if (item.userRating >= 6) {
        seedSignal = (item.userRating - 5) / 5; // 0.2 .. 1.0
      } else {
        continue; // Low-rated items should not positively propagate collaborative neighbors
      }
    } else if (item.isFavorite) {
      seedSignal = 0.9;
    } else if (item.status === 'watching' || item.status === 'completed') {
      seedSignal = 0.6;
    } else if (item.status === 'watchlist') {
      seedSignal = 0.4;
    }

    if (seedSignal <= 0) continue;

    const neighbors = collabNeighbors[String(item.animeId)];
    if (!neighbors || neighbors.length === 0) continue;

    for (const [neighborId, sim, commonUsers] of neighbors) {
      // Confidence shrinkage based on common users (saturates around 25+ common users)
      const confidence = Math.min(1, commonUsers / 25);
      const effectiveSim = sim * (0.55 + 0.45 * confidence);

      let acc = accumulators.get(neighborId);
      if (!acc) {
        acc = {
          weightedSimSum: 0,
          weightTotal: 0,
          sourceCount: 0,
          topSourceId: null,
          topSourceSim: 0,
        };
        accumulators.set(neighborId, acc);
      }

      acc.weightedSimSum += effectiveSim * seedSignal;
      acc.weightTotal += seedSignal;
      acc.sourceCount += 1;
      if (effectiveSim > acc.topSourceSim) {
        acc.topSourceSim = effectiveSim;
        acc.topSourceId = item.animeId;
      }
    }
  }

  for (const [animeId, acc] of accumulators.entries()) {
    if (acc.weightTotal <= 0) continue;
    const avgSim = acc.weightedSimSum / acc.weightTotal;
    // Slight multi-source reinforcement without exceeding 1.0
    const multiSourceBoost = Math.min(0.18, (acc.sourceCount - 1) * 0.045);
    const normalized = Math.max(0, Math.min(1, avgSim + multiSourceBoost));
    result.set(animeId, {
      score: normalized,
      sourceCount: acc.sourceCount,
    });
  }

  return result;
}

export function scoreCollaborativeItem(
  animeId: number,
  collection: CollectionItem[],
  collabIndex: CollabNeighborMap | null
): { score: number; sourceIds: number[]; totalCommonUsers: number } {
  if (!collabIndex) {
    return { score: 0, sourceIds: [], totalCommonUsers: 0 };
  }

  let weightedSum = 0;
  let weightTotal = 0;
  const sourceIds: number[] = [];
  let totalCommonUsers = 0;

  for (const item of collection) {
    if (item.animeId === animeId) continue;
    let seedWeight = 0;
    if (item.userRating !== null && item.userRating >= 6) {
      seedWeight = (item.userRating - 5) / 5;
    } else if (item.isFavorite) {
      seedWeight = 0.85;
    } else if (item.status === 'completed' || item.status === 'watching') {
      seedWeight = 0.5;
    }
    if (seedWeight <= 0) continue;

    const neighbors = collabIndex[String(item.animeId)];
    if (!neighbors) continue;

    const match = neighbors.find(([id]) => id === animeId);
    if (match) {
      const [, sim, common] = match;
      weightedSum += sim * seedWeight;
      weightTotal += seedWeight;
      sourceIds.push(item.animeId);
      totalCommonUsers += common;
    }
  }

  return {
    score: weightTotal > 0 ? Math.min(1, weightedSum / weightTotal) : 0,
    sourceIds,
    totalCommonUsers,
  };
}
