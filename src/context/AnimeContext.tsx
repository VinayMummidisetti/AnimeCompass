import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { loadInitialDataset } from '../data/dataLoader';
import { fetchJikanMetadata } from '../data/jikanClient';
import {
  addRecentlyViewed,
  clearAllCollectionItems,
  clearCollabIndexIDB,
  DEFAULT_PREFERENCES,
  deleteCollectionItem,
  getAllCollectionItems,
  getCachedRecommendations,
  loadPreferences,
  loadRecentlyViewed,
  saveCachedRecommendations,
  saveCollabIndexToIDB,
  savePreferences,
  upsertCollectionItem,
} from '../data/storage';
import { computeHybridRecommendations, computeTasteAnalytics } from '../ml/hybridRecommender';
import type {
  AnimeRecord,
  CollabNeighborMap,
  CollabStats,
  CollectionItem,
  CollectionStatus,
  DatasetMetadata,
  JikanMetadata,
  RecommendationSections,
  TasteAnalytics,
  UserPreferences,
  WorkerImportProgress,
} from '../types/anime';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

interface AnimeContextValue {
  loading: boolean;
  error: string | null;
  catalog: AnimeRecord[];
  animeMap: Map<number, AnimeRecord>;
  metadata: DatasetMetadata | null;
  collabNeighbors: CollabNeighborMap | null;
  collabStats: CollabStats | null;
  collection: CollectionItem[];
  collectionMap: Map<number, CollectionItem>;
  preferences: UserPreferences;
  recommendations: RecommendationSections | null;
  computingRecommendations: boolean;
  tasteAnalytics: TasteAnalytics | null;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  toggleFavorite: (animeId: number) => Promise<void>;
  setCollectionStatus: (animeId: number, status: CollectionStatus | null) => Promise<void>;
  setUserRating: (animeId: number, rating: number | null) => Promise<void>;
  setEpisodesWatched: (animeId: number, episodes: number) => Promise<void>;
  removeFromCollection: (animeId: number) => Promise<void>;
  clearCollection: () => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
  refreshRecommendations: () => void;
  importRatingsCsv: (file: File, minCommonUsers?: number) => void;
  clearCollabData: () => Promise<void>;
  importProgress: WorkerImportProgress | null;
  jikanCache: Record<number, JikanMetadata>;
  ensureJikanEnrichment: (animeId: number) => Promise<JikanMetadata | null>;
  recentlyViewedIds: number[];
  markViewed: (animeId: number) => void;
  // Compatibility aliases
  isLoadingCatalog: boolean;
  catalogMap: Map<number, AnimeRecord>;
  collabIndex: CollabNeighborMap | null;
  jikanMap: Record<number, JikanMetadata>;
  showOnboarding: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  toggleFavourite: (animeId: number) => Promise<void>;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const AnimeContext = createContext<AnimeContextValue | null>(null);

export const AnimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>(() => loadRecentlyViewed());

  const markViewed = useCallback((animeId: number) => {
    setRecentlyViewedIds(addRecentlyViewed(animeId));
  }, []);

  const openOnboarding = useCallback(() => setOnboardingOpen(true), []);
  const closeOnboarding = useCallback(() => setOnboardingOpen(false), []);
  const [error, setError] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<AnimeRecord[]>([]);
  const [metadata, setMetadata] = useState<DatasetMetadata | null>(null);
  const [collabNeighbors, setCollabNeighbors] = useState<CollabNeighborMap | null>(null);
  const [collabStats, setCollabStats] = useState<CollabStats | null>(null);
  const [collection, setCollection] = useState<CollectionItem[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [recommendations, setRecommendations] = useState<RecommendationSections | null>(null);
  const [computingRecommendations, setComputingRecommendations] = useState(false);
  const [refreshSeed, setRefreshSeed] = useState(0);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [importProgress, setImportProgress] = useState<WorkerImportProgress | null>(null);
  const [jikanCache, setJikanCache] = useState<Record<number, JikanMetadata>>({});

  const workerRef = useRef<Worker | null>(null);
  const pendingRecIdRef = useRef<string>('');

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  // Initialize dataset & user collection
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [dataset, savedCollection] = await Promise.all([
          loadInitialDataset(),
          getAllCollectionItems(),
        ]);
        if (!active) return;

        setCatalog(dataset.anime);
        setMetadata(dataset.metadata);
        setCollabNeighbors(dataset.collabNeighbors);
        setCollabStats(dataset.collabStats);
        setCollection(savedCollection);
        if (dataset.posters && Object.keys(dataset.posters).length > 0) {
          setJikanCache((prev) => ({ ...dataset.posters, ...prev }));
        }

        if (!loadPreferences().onboardingCompleted && savedCollection.length === 0) {
          setOnboardingOpen(true);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to initialize ANIMEVERSE.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Initialize Web Worker
  useEffect(() => {
    const worker = new Worker(
      new URL('../workers/recommendationWorker.ts', import.meta.url),
      { type: 'module' }
    );
    workerRef.current = worker;

    worker.onmessage = async (event: MessageEvent) => {
      const msg = event.data as {
        type: string;
        requestId?: string;
        sections?: RecommendationSections;
        progress?: WorkerImportProgress;
        neighbors?: CollabNeighborMap;
        stats?: CollabStats;
        message?: string;
      };

      if (msg.type === 'RECOMMEND_RESULT' && msg.sections) {
        if (msg.requestId === pendingRecIdRef.current) {
          setRecommendations(msg.sections);
          setComputingRecommendations(false);
        }
      } else if (msg.type === 'RATINGS_PROGRESS' && msg.progress) {
        setImportProgress(msg.progress);
      } else if (msg.type === 'RATINGS_RESULT' && msg.neighbors && msg.stats) {
        await saveCollabIndexToIDB(msg.neighbors, msg.stats);
        setCollabNeighbors(msg.neighbors);
        setCollabStats(msg.stats);
        setImportProgress({
          stage: 'done',
          rowsProcessed: msg.stats.totalRows,
          message: `Indexed ${msg.stats.indexedItems.toLocaleString()} anime from ${msg.stats.uniqueUsers.toLocaleString()} users.`,
          stats: msg.stats,
        });
        pushToast({
          title: 'Collaborative Matrix Indexed',
          description: `${msg.stats.keptRows.toLocaleString()} valid ratings processed into sparse item-item neighbors.`,
          tone: 'success',
        });
      } else if (msg.type === 'ERROR') {
        setComputingRecommendations(false);
        setImportProgress({
          stage: 'error',
          rowsProcessed: 0,
          message: msg.message || 'Worker error.',
        });
        pushToast({
          title: 'Processing Error',
          description: msg.message,
          tone: 'error',
        });
      }
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [pushToast]);

  const animeMap = useMemo(() => {
    const map = new Map<number, AnimeRecord>();
    for (const item of catalog) {
      map.set(item.id, item);
    }
    return map;
  }, [catalog]);

  const collectionMap = useMemo(() => {
    const map = new Map<number, CollectionItem>();
    for (const item of collection) {
      map.set(item.animeId, item);
    }
    return map;
  }, [collection]);

  // Compute recommendations in Web Worker whenever inputs change
  useEffect(() => {
    if (!metadata || catalog.length === 0) return;

    const signature = JSON.stringify({
      cLen: collection.length,
      cSig: collection.map((c) => `${c.animeId}:${c.isFavorite ? 1 : 0}:${c.status ?? ''}:${c.userRating ?? ''}`),
      preferences,
      collab: collabStats?.indexedItems ?? 0,
      refreshSeed,
    });

    let cancelled = false;
    setComputingRecommendations(true);

    (async () => {
      if (refreshSeed === 0) {
        const cached = await getCachedRecommendations(signature);
        if (cached && !cancelled) {
          setRecommendations(cached);
          setComputingRecommendations(false);
          return;
        }
      }

      if (workerRef.current) {
        const requestId = `${Date.now()}_${Math.random()}`;
        pendingRecIdRef.current = requestId;
        workerRef.current.postMessage({
          type: 'RECOMMEND',
          requestId,
          catalog,
          metadata,
          collection,
          preferences,
          collabNeighbors,
          refreshSeed,
        });
      } else {
        const sections = computeHybridRecommendations(
          catalog,
          metadata,
          collection,
          preferences,
          collabNeighbors,
          refreshSeed
        );
        if (!cancelled) {
          setRecommendations(sections);
          setComputingRecommendations(false);
        }
        await saveCachedRecommendations(signature, sections);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [catalog, metadata, collection, preferences, collabNeighbors, collabStats, refreshSeed]);

  // Save cached recommendations when worker finishes
  useEffect(() => {
    if (!recommendations) return;
    const signature = JSON.stringify({
      cLen: collection.length,
      cSig: collection.map((c) => `${c.animeId}:${c.isFavorite ? 1 : 0}:${c.status ?? ''}:${c.userRating ?? ''}`),
      preferences,
      collab: collabStats?.indexedItems ?? 0,
      refreshSeed,
    });
    void saveCachedRecommendations(signature, recommendations);
  }, [recommendations, collection, preferences, collabStats, refreshSeed]);

  const tasteAnalytics = useMemo(() => {
    if (!metadata || catalog.length === 0) return null;
    return computeTasteAnalytics(catalog, metadata, collection, preferences);
  }, [catalog, metadata, collection, preferences]);

  const upsertItem = useCallback(async (nextItem: CollectionItem) => {
    setCollection((prev) => {
      const exists = prev.some((p) => p.animeId === nextItem.animeId);
      if (exists) {
        return prev.map((p) => (p.animeId === nextItem.animeId ? nextItem : p));
      }
      return [nextItem, ...prev];
    });
    await upsertCollectionItem(nextItem);
  }, []);

  const toggleFavorite = useCallback(
    async (animeId: number) => {
      const existing = collectionMap.get(animeId);
      const anime = animeMap.get(animeId);
      const now = Date.now();

      if (existing) {
        const nextFav = !existing.isFavorite;
        if (!nextFav && existing.status === null && existing.userRating === null) {
          setCollection((prev) => prev.filter((p) => p.animeId !== animeId));
          await deleteCollectionItem(animeId);
        } else {
          await upsertItem({ ...existing, isFavorite: nextFav, updatedAt: now });
        }
        pushToast({
          title: nextFav ? 'Added to Favourites' : 'Removed from Favourites',
          description: anime?.name,
          tone: nextFav ? 'success' : 'info',
        });
      } else {
        await upsertItem({
          animeId,
          isFavorite: true,
          status: null,
          userRating: null,
          episodesWatched: 0,
          addedAt: now,
          updatedAt: now,
        });
        pushToast({
          title: 'Added to Favourites',
          description: anime?.name,
          tone: 'success',
        });
      }
    },
    [animeMap, collectionMap, pushToast, upsertItem]
  );

  const setCollectionStatus = useCallback(
    async (animeId: number, status: CollectionStatus | null) => {
      const existing = collectionMap.get(animeId);
      const anime = animeMap.get(animeId);
      const now = Date.now();

      const completedEpisodes =
        status === 'completed' && anime?.episodes ? anime.episodes : existing?.episodesWatched ?? 0;

      if (existing) {
        if (status === null && !existing.isFavorite && existing.userRating === null) {
          setCollection((prev) => prev.filter((p) => p.animeId !== animeId));
          await deleteCollectionItem(animeId);
        } else {
          await upsertItem({
            ...existing,
            status,
            episodesWatched: completedEpisodes,
            updatedAt: now,
          });
        }
      } else if (status !== null) {
        await upsertItem({
          animeId,
          isFavorite: false,
          status,
          userRating: null,
          episodesWatched: completedEpisodes,
          addedAt: now,
          updatedAt: now,
        });
      }

      const labels: Record<CollectionStatus, string> = {
        watchlist: 'Watch Queue',
        watching: 'Currently Watching',
        completed: 'Completed',
      };
      pushToast({
        title: status ? `Moved to ${labels[status]}` : 'Removed from List',
        description: anime?.name,
        tone: status ? 'success' : 'info',
      });
    },
    [animeMap, collectionMap, pushToast, upsertItem]
  );

  const setUserRating = useCallback(
    async (animeId: number, rating: number | null) => {
      const existing = collectionMap.get(animeId);
      const anime = animeMap.get(animeId);
      const now = Date.now();

      if (existing) {
        await upsertItem({
          ...existing,
          userRating: rating,
          updatedAt: now,
        });
      } else if (rating !== null) {
        await upsertItem({
          animeId,
          isFavorite: false,
          status: 'completed',
          userRating: rating,
          episodesWatched: anime?.episodes ?? 0,
          addedAt: now,
          updatedAt: now,
        });
      }
      if (rating !== null) {
        pushToast({
          title: `Rated ${rating}/10`,
          description: `${anime?.name ?? 'Anime'} — recommendations updated`,
          tone: 'success',
        });
      }
    },
    [animeMap, collectionMap, pushToast, upsertItem]
  );

  const setEpisodesWatched = useCallback(
    async (animeId: number, episodes: number) => {
      const existing = collectionMap.get(animeId);
      const anime = animeMap.get(animeId);
      const now = Date.now();
      const maxEp = anime?.episodes ?? episodes;
      const clamped = Math.max(0, Math.min(episodes, maxEp));

      if (existing) {
        await upsertItem({
          ...existing,
          episodesWatched: clamped,
          status:
            anime?.episodes && clamped >= anime.episodes
              ? 'completed'
              : existing.status ?? 'watching',
          updatedAt: now,
        });
      } else {
        await upsertItem({
          animeId,
          isFavorite: false,
          status: 'watching',
          userRating: null,
          episodesWatched: clamped,
          addedAt: now,
          updatedAt: now,
        });
      }
    },
    [animeMap, collectionMap, upsertItem]
  );

  const removeFromCollection = useCallback(
    async (animeId: number) => {
      setCollection((prev) => prev.filter((p) => p.animeId !== animeId));
      await deleteCollectionItem(animeId);
      pushToast({ title: 'Removed from Collection', tone: 'info' });
    },
    [pushToast]
  );

  const clearCollection = useCallback(async () => {
    setCollection([]);
    await clearAllCollectionItems();
    pushToast({ title: 'Collection Cleared', tone: 'info' });
  }, [pushToast]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next: UserPreferences = {
        ...prev,
        ...patch,
        weights: patch.weights ? { ...prev.weights, ...patch.weights } : prev.weights,
      };
      savePreferences(next);
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    const next = { ...DEFAULT_PREFERENCES, onboardingCompleted: true };
    setPreferences(next);
    savePreferences(next);
    pushToast({ title: 'Preferences Reset to Defaults', tone: 'info' });
  }, [pushToast]);

  const refreshRecommendations = useCallback(() => {
    setRefreshSeed((s) => s + 1);
    pushToast({
      title: 'Refreshing AI Recommendations',
      description: 'Recalculating hybrid similarity rankings...',
      tone: 'info',
    });
  }, [pushToast]);

  const importRatingsCsv = useCallback(
    (file: File, minCommonUsers = 5) => {
      if (!workerRef.current) return;
      const requestId = `csv_${Date.now()}`;
      setImportProgress({
        stage: 'parsing',
        rowsProcessed: 0,
        message: `Starting chunked stream of ${file.name}...`,
      });
      workerRef.current.postMessage({
        type: 'PARSE_RATINGS_CSV',
        requestId,
        file,
        validAnimeIds: catalog.map((a) => a.id),
        minCommonUsers,
      });
    },
    [catalog]
  );

  const clearCollabData = useCallback(async () => {
    await clearCollabIndexIDB();
    setCollabNeighbors(null);
    setCollabStats(null);
    setImportProgress(null);
    pushToast({
      title: 'Collaborative Index Cleared',
      description: 'Engine switched to Content + Bayesian Quality mode.',
      tone: 'info',
    });
  }, [pushToast]);

  const ensureJikanEnrichment = useCallback(
    async (animeId: number): Promise<JikanMetadata | null> => {
      if (jikanCache[animeId]) {
        return jikanCache[animeId];
      }
      const fetched = await fetchJikanMetadata(animeId);
      if (fetched) {
        setJikanCache((prev) => ({ ...prev, [animeId]: fetched }));
      }
      return fetched;
    },
    [jikanCache]
  );

  const value: AnimeContextValue = {
    loading,
    error,
    catalog,
    animeMap,
    metadata,
    collabNeighbors,
    collabStats,
    collection,
    collectionMap,
    preferences,
    recommendations,
    computingRecommendations,
    tasteAnalytics,
    onboardingOpen,
    setOnboardingOpen,
    toasts,
    pushToast,
    dismissToast,
    toggleFavorite,
    setCollectionStatus,
    setUserRating,
    setEpisodesWatched,
    removeFromCollection,
    clearCollection,
    updatePreferences,
    resetPreferences,
    refreshRecommendations,
    importRatingsCsv,
    clearCollabData,
    importProgress,
    jikanCache,
    ensureJikanEnrichment,
    recentlyViewedIds,
    markViewed,
    isLoadingCatalog: loading,
    catalogMap: animeMap,
    collabIndex: collabNeighbors,
    jikanMap: jikanCache,
    showOnboarding: onboardingOpen,
    openOnboarding,
    closeOnboarding,
    toggleFavourite: toggleFavorite,
    addToast: pushToast,
  };

  return <AnimeContext.Provider value={value}>{children}</AnimeContext.Provider>;
};

export function useAnime(): AnimeContextValue {
  const ctx = useContext(AnimeContext);
  if (!ctx) {
    throw new Error('useAnime must be used within AnimeProvider');
  }
  return ctx;
}
