import Papa from 'papaparse';
import { computeHybridRecommendations } from '../ml/hybridRecommender';
import type {
  AnimeRecord,
  CollabNeighborMap,
  CollabStats,
  CollectionItem,
  DatasetMetadata,
  RecommendationSections,
  UserPreferences,
  WorkerImportProgress,
} from '../types/anime';

type WorkerRequest =
  | {
      type: 'RECOMMEND';
      requestId: string;
      catalog: AnimeRecord[];
      metadata: DatasetMetadata;
      collection: CollectionItem[];
      preferences: UserPreferences;
      collabNeighbors: CollabNeighborMap | null;
      refreshSeed: number;
    }
  | {
      type: 'PARSE_RATINGS_CSV';
      requestId: string;
      file: File;
      validAnimeIds: number[];
      minCommonUsers?: number;
    };

type WorkerResponse =
  | {
      type: 'RECOMMEND_RESULT';
      requestId: string;
      sections: RecommendationSections;
    }
  | {
      type: 'RATINGS_PROGRESS';
      requestId: string;
      progress: WorkerImportProgress;
    }
  | {
      type: 'RATINGS_RESULT';
      requestId: string;
      neighbors: CollabNeighborMap;
      stats: CollabStats;
    }
  | {
      type: 'ERROR';
      requestId: string;
      message: string;
    };

function postTyped(message: WorkerResponse): void {
  self.postMessage(message);
}

function handleRatingsCsv(
  requestId: string,
  file: File,
  validAnimeIds: number[],
  minCommonUsers = 5
): void {
  const validSet = new Set(validAnimeIds);
  const userRatings = new Map<number, Map<number, number>>();
  const itemCounts = new Map<number, number>();
  const itemNormSq = new Map<number, number>();

  let totalRows = 0;
  let keptRows = 0;
  let ignoredUnrated = 0;
  let ignoredUnmatched = 0;
  let lastProgressAt = 0;

  Papa.parse<Record<string, string>>(file, {
    header: true,
    skipEmptyLines: true,
    chunkSize: 1024 * 1024 * 2, // 2MB chunks to keep memory smooth on 7.8M rows
    chunk(results) {
      for (const row of results.data) {
        totalRows += 1;
        const userId = Number.parseInt(row.user_id ?? '', 10);
        const animeId = Number.parseInt(row.anime_id ?? '', 10);
        const rating = Number.parseFloat(row.rating ?? '');

        if (!Number.isFinite(userId) || !Number.isFinite(animeId)) continue;
        if (rating === -1 || !Number.isFinite(rating) || rating < 1 || rating > 10) {
          ignoredUnrated += 1;
          continue;
        }
        if (!validSet.has(animeId)) {
          ignoredUnmatched += 1;
          continue;
        }

        let uMap = userRatings.get(userId);
        if (!uMap) {
          uMap = new Map<number, number>();
          userRatings.set(userId, uMap);
        }
        // Deduplicate user-anime pairs (keep latest score)
        if (!uMap.has(animeId)) {
          keptRows += 1;
        }
        uMap.set(animeId, rating);
      }

      const now = Date.now();
      if (now - lastProgressAt > 350) {
        lastProgressAt = now;
        postTyped({
          type: 'RATINGS_PROGRESS',
          requestId,
          progress: {
            stage: 'parsing',
            rowsProcessed: totalRows,
            message: `Parsed ${totalRows.toLocaleString()} rating rows (${keptRows.toLocaleString()} valid)...`,
          },
        });
      }
    },
    complete() {
      postTyped({
        type: 'RATINGS_PROGRESS',
        requestId,
        progress: {
          stage: 'indexing',
          rowsProcessed: totalRows,
          message: `Building sparse item-item similarity index across ${userRatings.size.toLocaleString()} users...`,
        },
      });

      const cooccurrence = new Map<number, Map<number, { dot: number; count: number }>>();

      for (const uMap of userRatings.values()) {
        if (uMap.size < 2) continue;

        let mean = 0;
        for (const r of uMap.values()) mean += r;
        mean /= uMap.size;

        const centered: [number, number][] = [];
        for (const [aid, r] of uMap.entries()) {
          const c = r - mean;
          if (Math.abs(c) < 0.05) continue;
          centered.push([aid, c]);
          itemNormSq.set(aid, (itemNormSq.get(aid) ?? 0) + c * c);
          itemCounts.set(aid, (itemCounts.get(aid) ?? 0) + 1);
        }

        // Cap per-user pairs to keep worst-case quadratic complexity bounded
        const slice = centered.slice(0, 75);
        for (let i = 0; i < slice.length; i++) {
          const [aId, aVal] = slice[i];
          let aMap = cooccurrence.get(aId);
          if (!aMap) {
            aMap = new Map();
            cooccurrence.set(aId, aMap);
          }
          for (let j = i + 1; j < slice.length; j++) {
            const [bId, bVal] = slice[j];
            let entry = aMap.get(bId);
            if (!entry) {
              entry = { dot: 0, count: 0 };
              aMap.set(bId, entry);
            }
            entry.dot += aVal * bVal;
            entry.count += 1;

            let bMap = cooccurrence.get(bId);
            if (!bMap) {
              bMap = new Map();
              cooccurrence.set(bId, bMap);
            }
            let rev = bMap.get(aId);
            if (!rev) {
              rev = { dot: 0, count: 0 };
              bMap.set(aId, rev);
            }
            rev.dot += aVal * bVal;
            rev.count += 1;
          }
        }
      }

      const neighbors: CollabNeighborMap = {};
      let indexedItems = 0;

      for (const [aid, nMap] of cooccurrence.entries()) {
        const normA = Math.sqrt(itemNormSq.get(aid) ?? 0);
        if (normA === 0) continue;

        const list: [number, number, number][] = [];
        for (const [bid, stat] of nMap.entries()) {
          if (stat.count < minCommonUsers) continue;
          const normB = Math.sqrt(itemNormSq.get(bid) ?? 0);
          if (normB === 0) continue;
          const sim = stat.dot / (normA * normB);
          if (sim > 0.05) {
            list.push([bid, Number(sim.toFixed(4)), stat.count]);
          }
        }

        if (list.length > 0) {
          list.sort((a, b) => b[1] - a[1]);
          neighbors[String(aid)] = list.slice(0, 20);
          indexedItems += 1;
        }
      }

      const stats: CollabStats = {
        totalRows,
        keptRows,
        ignoredUnrated,
        ignoredUnmatched,
        uniqueUsers: userRatings.size,
        indexedItems,
        minCommonUsers,
      };

      postTyped({
        type: 'RATINGS_RESULT',
        requestId,
        neighbors,
        stats,
      });
    },
    error(err) {
      postTyped({
        type: 'ERROR',
        requestId,
        message: err.message || 'Failed to parse ratings CSV.',
      });
    },
  });
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  try {
    if (msg.type === 'RECOMMEND') {
      const sections = computeHybridRecommendations(
        msg.catalog,
        msg.metadata,
        msg.collection,
        msg.preferences,
        msg.collabNeighbors,
        msg.refreshSeed
      );
      postTyped({
        type: 'RECOMMEND_RESULT',
        requestId: msg.requestId,
        sections,
      });
    } else if (msg.type === 'PARSE_RATINGS_CSV') {
      handleRatingsCsv(
        msg.requestId,
        msg.file,
        msg.validAnimeIds,
        msg.minCommonUsers ?? 5
      );
    }
  } catch (err) {
    postTyped({
      type: 'ERROR',
      requestId: msg.requestId,
      message: err instanceof Error ? err.message : 'Worker computation failed.',
    });
  }
};
