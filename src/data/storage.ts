import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AnimeRecord,
  CollabNeighborMap,
  CollabStats,
  CollectionItem,
  CollectionMap,
  DatasetMetadata,
  JikanMetadata,
  RecommendationSections,
  UserPreferences,
} from '../types/anime';

interface AnimeVerseDB extends DBSchema {
  catalog: {
    key: string;
    value: {
      key: string;
      anime: AnimeRecord[];
      metadata: DatasetMetadata;
      updatedAt: number;
    };
  };
  collabIndex: {
    key: string;
    value: {
      key: string;
      neighbors: CollabNeighborMap;
      stats: CollabStats;
      updatedAt: number;
    };
  };
  collection: {
    key: number;
    value: CollectionItem;
  };
  jikanCache: {
    key: number;
    value: JikanMetadata;
  };
}

const DB_NAME = 'animeverse_db_v2';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<AnimeVerseDB>> | null = null;

function getDB(): Promise<IDBPDatabase<AnimeVerseDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AnimeVerseDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('catalog')) {
          db.createObjectStore('catalog', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('collabIndex')) {
          db.createObjectStore('collabIndex', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('collection')) {
          db.createObjectStore('collection', { keyPath: 'animeId' });
        }
        if (!db.objectStoreNames.contains('jikanCache')) {
          db.createObjectStore('jikanCache', { keyPath: 'malId' });
        }
      },
    });
  }
  return dbPromise;
}

// LocalStorage Keys
const PREFS_KEY = 'animeverse_user_prefs_v1';
const SEARCH_HISTORY_KEY = 'animeverse_search_history_v1';
const RECENT_VIEWED_KEY = 'animeverse_recent_viewed_v1';

export const DEFAULT_PREFERENCES: UserPreferences = {
  favoriteGenres: [],
  dislikedGenres: [],
  favoriteAnimeIds: [],
  preferredTypes: [],
  minRating: 0,
  episodeRange: 'any',
  diversity: 0.35,
  language: 'en',
  weights: {
    content: 0.45,
    collaborative: 0.35,
    rating: 0.15,
    popularity: 0.05,
  },
  onboardingCompleted: false,
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      weights: {
        ...DEFAULT_PREFERENCES.weights,
        ...(parsed.weights ?? {}),
      },
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSearchHistory(): string[] {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function addSearchHistory(term: string): string[] {
  const clean = term.trim();
  if (!clean) return loadSearchHistory();
  const prev = loadSearchHistory().filter((t) => t.toLowerCase() !== clean.toLowerCase());
  const next = [clean, ...prev].slice(0, 10);
  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearSearchHistory(): void {
  try {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  } catch {
    // ignore
  }
}

export function loadRecentlyViewed(): number[] {
  try {
    const raw = localStorage.getItem(RECENT_VIEWED_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(animeId: number): number[] {
  const prev = loadRecentlyViewed().filter((id) => id !== animeId);
  const next = [animeId, ...prev].slice(0, 20);
  try {
    localStorage.setItem(RECENT_VIEWED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

// IndexedDB Catalog
export async function getCachedCatalog(): Promise<{
  anime: AnimeRecord[];
  metadata: DatasetMetadata;
} | null> {
  try {
    const db = await getDB();
    const record = await db.get('catalog', 'primary');
    if (!record) return null;
    return { anime: record.anime, metadata: record.metadata };
  } catch {
    return null;
  }
}

export const loadCatalogFromIDB = getCachedCatalog;

export async function saveCachedCatalog(
  anime: AnimeRecord[],
  metadata: DatasetMetadata
): Promise<void> {
  try {
    const db = await getDB();
    await db.put('catalog', {
      key: 'primary',
      anime,
      metadata,
      updatedAt: Date.now(),
    });
  } catch {
    // ignore
  }
}

export const saveCatalogToIDB = saveCachedCatalog;

// IndexedDB Collaborative Neighbors
export async function getCachedCollabIndex(): Promise<{
  neighbors: CollabNeighborMap;
  stats: CollabStats;
} | null> {
  try {
    const db = await getDB();
    const record = await db.get('collabIndex', 'primary');
    if (!record) return null;
    return { neighbors: record.neighbors, stats: record.stats };
  } catch {
    return null;
  }
}

export const loadCollabIndexFromIDB = getCachedCollabIndex;

export async function saveCachedCollabIndex(
  neighbors: CollabNeighborMap,
  stats: CollabStats
): Promise<void> {
  try {
    const db = await getDB();
    await db.put('collabIndex', {
      key: 'primary',
      neighbors,
      stats,
      updatedAt: Date.now(),
    });
  } catch {
    // ignore
  }
}

export const saveCollabIndexToIDB = saveCachedCollabIndex;

export async function clearCachedCollabIndex(): Promise<void> {
  try {
    const db = await getDB();
    await db.delete('collabIndex', 'primary');
  } catch {
    // ignore
  }
}

export const clearCollabIndexIDB = clearCachedCollabIndex;

// IndexedDB User Collection
export async function loadCollection(): Promise<CollectionMap> {
  try {
    const db = await getDB();
    const items = await db.getAll('collection');
    const map: CollectionMap = {};
    for (const item of items) {
      map[item.animeId] = item;
    }
    return map;
  } catch {
    return {};
  }
}

export async function getAllCollectionItems(): Promise<CollectionItem[]> {
  try {
    const db = await getDB();
    return await db.getAll('collection');
  } catch {
    return [];
  }
}

export async function saveCollectionItem(item: CollectionItem): Promise<void> {
  try {
    const db = await getDB();
    await db.put('collection', item);
  } catch {
    // ignore
  }
}

export const upsertCollectionItem = saveCollectionItem;

export async function deleteCollectionItem(animeId: number): Promise<void> {
  try {
    const db = await getDB();
    await db.delete('collection', animeId);
  } catch {
    // ignore
  }
}

export async function clearAllCollection(): Promise<void> {
  try {
    const db = await getDB();
    await db.clear('collection');
  } catch {
    // ignore
  }
}

export const clearAllCollectionItems = clearAllCollection;

// Recommendation Cache (LocalStorage lightweight)
const REC_CACHE_KEY = 'animeverse_rec_cache_v1';

export async function getCachedRecommendations(
  signature: string
): Promise<RecommendationSections | null> {
  try {
    const raw = localStorage.getItem(REC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { signature: string; sections: RecommendationSections };
    if (parsed.signature !== signature) return null;
    return parsed.sections;
  } catch {
    return null;
  }
}

export async function saveCachedRecommendations(
  signature: string,
  sections: RecommendationSections
): Promise<void> {
  try {
    localStorage.setItem(REC_CACHE_KEY, JSON.stringify({ signature, sections }));
  } catch {
    // ignore
  }
}

// IndexedDB Jikan Cache
export async function getJikanCacheItem(animeId: number): Promise<JikanMetadata | null> {
  try {
    const db = await getDB();
    const item = await db.get('jikanCache', animeId);
    return item ?? null;
  } catch {
    return null;
  }
}

export const getCachedJikan = getJikanCacheItem;

export async function getAllJikanCache(): Promise<Record<number, JikanMetadata>> {
  try {
    const db = await getDB();
    const items = await db.getAll('jikanCache');
    const map: Record<number, JikanMetadata> = {};
    for (const item of items) {
      map[item.malId] = item;
    }
    return map;
  } catch {
    return {};
  }
}

export async function saveJikanCacheItem(item: JikanMetadata): Promise<void> {
  try {
    const db = await getDB();
    await db.put('jikanCache', item);
  } catch {
    // ignore
  }
}

export const saveJikanCache = saveJikanCacheItem;
