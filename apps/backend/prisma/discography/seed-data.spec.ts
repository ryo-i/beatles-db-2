import { join } from 'path';
import { assertSeedLinks, readSeed, toSeed, SeedData } from './seed-data';

const seedDir = join(__dirname, '../../../../data/seed');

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

describe('assertSeedLinks', () => {
  it('data/seed のテーブル同士が紐づく', () => {
    expect(() => assertSeedLinks(readSeed(seedDir))).not.toThrow();
  });

  it('曲のカタログ番号がリリースに無いと失敗する', () => {
    const seed = linkedSeed();
    seed.tracks[0].catalogCode = 'MISSING';

    expect(() => assertSeedLinks(seed)).toThrow(/MISSING/);
  });

  it('クレジットの人物が persons に無いと失敗する', () => {
    const seed = linkedSeed();
    seed.trackCredits[0].person = 'Nobody';

    expect(() => assertSeedLinks(seed)).toThrow(/Nobody/);
  });
});

function linkedSeed(): SeedData {
  return toSeed({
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
          { person: 'Robert Freeman', role: 'photography', billing: 'primary' },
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
}
