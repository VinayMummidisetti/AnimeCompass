import type {
  AnimeRecord,
  CollabNeighborMap,
  CollabStats,
  DatasetMetadata,
  JikanMetadata,
} from '../types/anime';
import {
  loadCatalogFromIDB,
  loadCollabIndexFromIDB,
  saveCatalogToIDB,
  saveCollabIndexToIDB,
} from './storage';

export interface LoadedDataset {
  anime: AnimeRecord[];
  metadata: DatasetMetadata;
  collabNeighbors: CollabNeighborMap | null;
  collabStats: CollabStats | null;
  posters: Record<number, JikanMetadata>;
}

export async function loadInitialDataset(): Promise<LoadedDataset> {
  const [cachedCatalog, cachedCollab] = await Promise.all([
    loadCatalogFromIDB(),
    loadCollabIndexFromIDB(),
  ]);

  let anime: AnimeRecord[] = [];
  let metadata: DatasetMetadata | null = null;

  if (cachedCatalog && cachedCatalog.anime.length > 0) {
    anime = cachedCatalog.anime;
    metadata = cachedCatalog.metadata;
  } else {
    const [animeRes, metaRes] = await Promise.all([
      fetch('/data/anime.clean.json'),
      fetch('/data/metadata.json'),
    ]);

    if (!animeRes.ok || !metaRes.ok) {
      throw new Error('Failed to load preprocessed anime dataset assets.');
    }

    anime = (await animeRes.json()) as AnimeRecord[];
    metadata = (await metaRes.json()) as DatasetMetadata;
    await saveCatalogToIDB(anime, metadata);
  }

  let collabNeighbors: CollabNeighborMap | null = cachedCollab?.neighbors ?? null;
  let collabStats: CollabStats | null = cachedCollab?.stats ?? null;

  if (!collabNeighbors) {
    try {
      const collabRes = await fetch('/data/collab-neighbors.json');
      if (collabRes.ok) {
        const parsed = (await collabRes.json()) as {
          neighbors?: CollabNeighborMap;
          stats?: CollabStats;
        };
        if (parsed.neighbors && parsed.stats) {
          collabNeighbors = parsed.neighbors;
          collabStats = parsed.stats;
          await saveCollabIndexToIDB(collabNeighbors, collabStats);
        }
      }
    } catch {
      // Optional asset; application runs cleanly in content + rating + popularity mode
    }
  }

  let posters: Record<number, JikanMetadata> = {};
  try {
    const postersRes = await fetch('/data/posters.json');
    if (postersRes.ok) {
      posters = (await postersRes.json()) as Record<number, JikanMetadata>;
    }
  } catch {
    // Optional static poster cache
  }

  return {
    anime,
    metadata: metadata!,
    collabNeighbors,
    collabStats,
    posters,
  };
}
