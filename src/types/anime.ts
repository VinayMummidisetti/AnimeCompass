export interface AnimeRecord {
  id: number;
  name: string;
  genres: string[];
  type: string;
  episodes: number | null;
  rating: number | null;
  members: number;
  bayesianRating: number;
  popularityNorm: number;
}

export interface DatasetMetadata {
  totalAnime: number;
  ratedAnimeCount: number;
  globalMeanRating: number;
  bayesianM: number;
  maxMembers: number;
  maxLogMembers: number;
  genres: string[];
  genreCounts: Record<string, number>;
  genreIdf: Record<string, number>;
  types: string[];
  typeCounts: Record<string, number>;
  generatedAt: string;
}

export type NeighborEntry = [neighborId: number, similarity: number, commonUsers: number];
export type CollabNeighborMap = Record<string, NeighborEntry[]>;

export interface CollabStats {
  totalRows: number;
  keptRows: number;
  ignoredUnrated: number;
  ignoredUnmatched: number;
  uniqueUsers: number;
  indexedItems: number;
  minCommonUsers?: number;
}

export type CollectionStatus = 'watchlist' | 'watching' | 'completed';

export interface CollectionItem {
  animeId: number;
  isFavorite: boolean;
  status: CollectionStatus | null;
  userRating: number | null; // 1-10 scale
  episodesWatched: number;
  addedAt: number;
  updatedAt: number;
}

export type CollectionMap = Record<number, CollectionItem>;

export interface HybridWeights {
  content: number; // default 0.45
  collaborative: number; // default 0.35
  rating: number; // default 0.15
  popularity: number; // default 0.05
}

export type EpisodeRangePreference = 'any' | 'short' | 'medium' | 'long' | 'movie';
export type EpisodeRangePref = EpisodeRangePreference;

export interface UserPreferences {
  favoriteGenres: string[];
  dislikedGenres: string[];
  favoriteAnimeIds: number[];
  preferredTypes: string[];
  minRating: number;
  episodeRange: EpisodeRangePreference;
  diversity: number; // 0 to 1
  language: 'en' | 'ja-romaji';
  weights: HybridWeights;
  onboardingCompleted: boolean;
}

export interface JikanMetadata {
  malId: number;
  imageUrl: string | null;
  largeImageUrl: string | null;
  synopsis: string | null;
  year: number | null;
  studios: string[];
  score: number | null;
  fetchedAt: number;
  notFound?: boolean;
}

export interface RecommendationScoreBreakdown {
  contentScore: number;
  collaborativeScore: number;
  ratingScore: number;
  popularityScore: number;
  hybridScore: number; // 0-1 normalized model similarity / hybrid score
}

export type RecommendationCategoryTag =
  | 'best-match'
  | 'genre-match'
  | 'similar-favorite'
  | 'curated-discovery'
  | 'rating-history'
  | 'hidden-gem'
  | 'new-genre';

export interface RecommendationItem {
  anime: AnimeRecord;
  breakdown: RecommendationScoreBreakdown;
  matchedGenres: string[];
  similarToFavorites: { id: number; name: string; similarity: number }[];
  collabSourceCount: number;
  explanations: string[];
  categoryTag: RecommendationCategoryTag;
}

export interface RecommendationSections {
  topPicks: RecommendationItem[];
  bestGenreMatches: RecommendationItem[];
  similarToFavorites: RecommendationItem[];
  highlyRatedDiscoveries: RecommendationItem[];
  basedOnRatingHistory: RecommendationItem[];
  hiddenGems: RecommendationItem[];
  newGenreExploration: RecommendationItem[];
  isColdStartFallback: boolean;
  collabActive: boolean;
  computedAt: number;
}

export interface TasteAnalytics {
  topGenres: {
    genre: string;
    weight: number;
    count: number;
    avgUserRating: number | null;
  }[];
  ratingDistribution: { bucket: string; count: number }[];
  typeDistribution: { name: string; value: number }[];
  preferenceRadar: { subject: string; score: number; fullMark: number }[];
  totalInteractions: number;
  averageUserRating: number | null;
  dominantType: string | null;
}

export interface WorkerImportProgress {
  stage: 'parsing' | 'indexing' | 'done' | 'error';
  rowsProcessed: number;
  message: string;
  stats?: CollabStats;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
