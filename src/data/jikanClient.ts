import type { JikanMetadata } from '../types/anime';
import { getCachedJikan, saveJikanCache } from './storage';

const JIKAN_BASE = 'https://api.jikan.moe/v4/anime';
const MIN_REQUEST_INTERVAL_MS = 420; // Respect Jikan's ~3 req/s rate limit

const inflight = new Map<number, Promise<JikanMetadata | null>>();
let queueTail: Promise<void> = Promise.resolve();
let lastRequestAt = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function enqueueRateLimited<T>(task: () => Promise<T>): Promise<T> {
  const next = queueTail.then(async () => {
    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < MIN_REQUEST_INTERVAL_MS) {
      await sleep(MIN_REQUEST_INTERVAL_MS - elapsed);
    }
    lastRequestAt = Date.now();
    return task();
  });
  queueTail = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

interface JikanApiResponse {
  data?: {
    mal_id?: number;
    images?: {
      webp?: {
        image_url?: string;
        large_image_url?: string;
      };
      jpg?: {
        image_url?: string;
        large_image_url?: string;
      };
    };
    synopsis?: string | null;
    year?: number | null;
    score?: number | null;
    studios?: Array<{ name?: string }>;
  };
}

export async function fetchJikanMetadata(
  animeId: number
): Promise<JikanMetadata | null> {
  const cached = await getCachedJikan(animeId);
  if (cached) {
    return cached.notFound ? null : cached;
  }

  const existing = inflight.get(animeId);
  if (existing) {
    return existing;
  }

  const promise = enqueueRateLimited(async (): Promise<JikanMetadata | null> => {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 7000);
      const response = await fetch(`${JIKAN_BASE}/${animeId}`, {
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (response.status === 404) {
        const miss: JikanMetadata = {
          malId: animeId,
          imageUrl: null,
          largeImageUrl: null,
          synopsis: null,
          year: null,
          studios: [],
          score: null,
          fetchedAt: Date.now(),
          notFound: true,
        };
        await saveJikanCache(miss);
        return null;
      }

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as JikanApiResponse;
      const d = payload.data;
      if (!d) return null;

      const imageUrl =
        d.images?.webp?.image_url ?? d.images?.jpg?.image_url ?? null;
      const largeImageUrl =
        d.images?.webp?.large_image_url ??
        d.images?.jpg?.large_image_url ??
        imageUrl;

      const entry: JikanMetadata = {
        malId: animeId,
        imageUrl,
        largeImageUrl,
        synopsis: d.synopsis ?? null,
        year: d.year ?? null,
        studios: Array.isArray(d.studios)
          ? d.studios
              .map((s) => s.name)
              .filter((name): name is string => Boolean(name))
          : [],
        score: typeof d.score === 'number' ? d.score : null,
        fetchedAt: Date.now(),
      };

      await saveJikanCache(entry);
      return entry;
    } catch {
      // Fallback to public AniList GraphQL API by MAL ID (no API key required)
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 7000);
        const res = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            query: `query ($id: Int) { Media(idMal: $id, type: ANIME) { idMal coverImage { large extraLarge } description(asHtml: false) seasonYear averageScore studios(isMain: true) { nodes { name } } } }`,
            variables: { id: animeId },
          }),
          signal: controller.signal,
        });
        window.clearTimeout(timer);
        if (res.ok) {
          const ani = (await res.json()) as {
            data?: {
              Media?: {
                coverImage?: { large?: string; extraLarge?: string };
                description?: string | null;
                seasonYear?: number | null;
                averageScore?: number | null;
                studios?: { nodes?: Array<{ name?: string }> };
              };
            };
          };
          const m = ani.data?.Media;
          const imageUrl = m?.coverImage?.large ?? m?.coverImage?.extraLarge ?? null;
          if (m && imageUrl) {
            const entry: JikanMetadata = {
              malId: animeId,
              imageUrl,
              largeImageUrl: m.coverImage?.extraLarge ?? imageUrl,
              synopsis: m.description ? m.description.replace(/<[^>]+>/g, '').trim() : null,
              year: m.seasonYear ?? null,
              studios: (m.studios?.nodes ?? [])
                .map((s) => s.name)
                .filter((name): name is string => Boolean(name)),
              score: typeof m.averageScore === 'number' ? Number((m.averageScore / 10).toFixed(2)) : null,
              fetchedAt: Date.now(),
            };
            await saveJikanCache(entry);
            return entry;
          }
        }
      } catch {
        // Both Jikan and AniList unavailable; fallback artwork remains active
      }
      return null;
    } finally {
      inflight.delete(animeId);
    }
  });

  inflight.set(animeId, promise);
  return promise;
}
