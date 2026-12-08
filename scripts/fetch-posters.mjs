import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve('public/data');
const animePath = path.join(dataDir, 'anime.clean.json');
const postersPath = path.join(dataDir, 'posters.json');

const anime = JSON.parse(fs.readFileSync(animePath, 'utf8'));

let posters = {};
if (fs.existsSync(postersPath)) {
  try {
    posters = JSON.parse(fs.readFileSync(postersPath, 'utf8'));
  } catch {
    posters = {};
  }
}

// Fetch posters for all anime in the cleaned catalog
const targetIds = anime.map((item) => item.id);

const missingIds = targetIds.filter((id) => !(posters[id] && posters[id].imageUrl));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const QUERY = `
query ($ids: [Int]) {
  Page(perPage: 50) {
    media(idMal_in: $ids, type: ANIME) {
      idMal
      coverImage {
        large
        extraLarge
      }
      description(asHtml: false)
      seasonYear
      averageScore
      studios(isMain: true) {
        nodes {
          name
        }
      }
    }
  }
}
`;

let fetched = 0;
let failedBatches = 0;
const BATCH_SIZE = 50;

console.log(`Fetching posters via AniList GraphQL for ${missingIds.length} anime in batches of ${BATCH_SIZE}...`);

for (let i = 0; i < missingIds.length; i += BATCH_SIZE) {
  const batch = missingIds.slice(i, i + BATCH_SIZE);
  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { ids: batch },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (res.status === 429) {
      await sleep(3000);
      i -= BATCH_SIZE;
      continue;
    }

    if (!res.ok) {
      failedBatches += 1;
      await sleep(900);
      continue;
    }

    const payload = await res.json();
    const mediaList = payload?.data?.Page?.media ?? [];
    for (const m of mediaList) {
      if (!m?.idMal) continue;
      const imageUrl = m.coverImage?.large ?? m.coverImage?.extraLarge ?? null;
      const largeImageUrl = m.coverImage?.extraLarge ?? imageUrl;
      if (!imageUrl) continue;

      posters[m.idMal] = {
        malId: m.idMal,
        imageUrl,
        largeImageUrl,
        synopsis: m.description
          ? m.description.replace(/<[^>]+>/g, '').trim()
          : null,
        year: m.seasonYear ?? null,
        studios: (m.studios?.nodes ?? []).map((s) => s.name).filter(Boolean),
        score: m.averageScore ? Number((m.averageScore / 10).toFixed(2)) : null,
        fetchedAt: Date.now(),
      };
      fetched += 1;
    }

    console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(missingIds.length / BATCH_SIZE)}: total saved = ${Object.keys(posters).length}`);
  } catch {
    failedBatches += 1;
  }

  await sleep(750);
}

fs.writeFileSync(postersPath, JSON.stringify(posters));
console.log(`Done! Fetched ${fetched} new posters (${failedBatches} failed batches). Total in posters.json: ${Object.keys(posters).length}`);
