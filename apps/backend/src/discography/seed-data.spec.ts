import { readFileSync } from 'fs';
import { join } from 'path';
import { parseRows } from './parse-data';
import { readSheet, SEED_FILES, SeedData, toSeed } from './seed-data';

const seedDir = join(__dirname, '../../../../data/seed');

function loadSeed(): SeedData {
  return {
    labels: JSON.parse(readFileSync(join(seedDir, SEED_FILES.labels), 'utf8')),
    persons: JSON.parse(
      readFileSync(join(seedDir, SEED_FILES.persons), 'utf8'),
    ),
    roles: JSON.parse(readFileSync(join(seedDir, SEED_FILES.roles), 'utf8')),
    releases: JSON.parse(
      readFileSync(join(seedDir, SEED_FILES.releases), 'utf8'),
    ),
    tracks: JSON.parse(readFileSync(join(seedDir, SEED_FILES.tracks), 'utf8')),
    trackCredits: JSON.parse(
      readFileSync(join(seedDir, SEED_FILES.trackCredits), 'utf8'),
    ),
    releaseCredits: JSON.parse(
      readFileSync(join(seedDir, SEED_FILES.releaseCredits), 'utf8'),
    ),
    originals: JSON.parse(
      readFileSync(join(seedDir, SEED_FILES.originals), 'utf8'),
    ),
  };
}

describe('toSeed', () => {
  it('リリースの共通項目を曲ごとに繰り返さない', () => {
    const seed = toSeed({
      releases: [
        {
          catalogCode: 'BE-S-01',
          title: 'Love Me Do',
          format: 'Single',
          releaseDate: '1962-10-05',
          label: 'Parlophone',
          country: 'UK',
          category: 'Beatles',
          icon: 'BE',
          path: 'beatles',
          artwork: [
            {
              person: 'Robert Freeman',
              role: 'photography',
              billing: 'primary',
            },
          ],
        },
      ],
      tracks: [
        {
          id: 10,
          catalogCode: 'BE-S-01',
          title: 'Love Me Do',
          artist: 'The Beatles',
          disc: 1,
          side: 'A',
          number: 1,
          remarks: '備考',
          source: '-',
          credits: [
            { person: 'John Lennon', role: 'vocal', billing: 'secondary' },
          ],
          originals: ['The Beatles'],
        },
      ],
    });

    expect(seed.releases).toEqual([
      {
        catalogCode: 'BE-S-01',
        title: 'Love Me Do',
        format: 'Single',
        releaseDate: '1962-10-05',
        label: 'Parlophone',
        country: 'UK',
        category: 'Beatles',
        icon: 'BE',
        path: 'beatles',
      },
    ]);
    expect(seed.tracks[0]).not.toHaveProperty('releaseDate');
    expect(seed.trackCredits).toEqual([
      {
        trackId: 10,
        person: 'John Lennon',
        role: 'vocal',
        billing: 'secondary',
      },
    ]);
    expect(seed.releaseCredits).toEqual([
      {
        catalogCode: 'BE-S-01',
        person: 'Robert Freeman',
        role: 'photography',
      },
    ]);
  });
});

describe('data/seed', () => {
  it('data.json を分けた結果と一致する', () => {
    const parsed = parseRows(
      readSheet(join(__dirname, '../../../../data/data.json')),
    );
    const seed = loadSeed();

    expect(seed.releases).toHaveLength(59);
    expect(seed.tracks).toHaveLength(370);
    expect(seed).toEqual(toSeed(parsed));
  });
});
