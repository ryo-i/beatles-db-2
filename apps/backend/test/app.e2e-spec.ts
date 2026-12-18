import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

type FindManyArgs = {
  where?: {
    path?: string;
    id?: number | { in: number[] };
    role?: { name?: string };
  };
  select?: {
    catalogCode?: boolean;
    id?: boolean;
    originals?: boolean;
    release?: { select?: { releaseDate?: boolean } };
  };
};

type FindUniqueArgs = {
  where: { catalogCode?: string; id?: number };
};

describe('API (e2e)', () => {
  let app: INestApplication;
  let count: jest.Mock;
  let releaseFindMany: jest.Mock;
  let trackFindMany: jest.Mock;

  beforeEach(async () => {
    count = jest.fn().mockResolvedValue(1);
    releaseFindMany = jest.fn().mockImplementation((args: FindManyArgs) => {
      const rows = releaseRows().filter((row) =>
        args.where?.path ? row.path === args.where.path : true,
      );
      if (args.select?.catalogCode) {
        return rows;
      }
      return rows.map((row) => ({
        format: row.format,
        releaseDate: row.releaseDate,
        path: row.path,
        category: row.category,
      }));
    });
    const prismaServiceMock = {
      release: {
        findUnique: jest
          .fn()
          .mockImplementation(({ where }: FindUniqueArgs) => {
            if (where.catalogCode === 'BE-A-01') {
              return { title: 'Please Please Me', format: 'Album' };
            }
            if (where.catalogCode === 'BE-S-02') {
              return { title: 'Please Please Me', format: 'Single' };
            }
            return null;
          }),
        findMany: releaseFindMany,
      },
      track: {
        findUnique: jest
          .fn()
          .mockImplementation(({ where }: FindUniqueArgs) => {
            if (where.id !== 10) {
              return null;
            }
            return trackRow();
          }),
        count,
        findMany: (trackFindMany = jest
          .fn()
          .mockImplementation((args: FindManyArgs) => {
            if (args.select?.id) {
              return [listRow()];
            }
            if (args.select?.originals) {
              return [
                { originals: [{ name: 'The Beatles' }] },
                { originals: [{ name: 'Carl Perkins' }] },
              ];
            }
            if (args.select?.release?.select?.releaseDate) {
              return [
                {
                  release: {
                    format: 'Single',
                    releaseDate: new Date('1962-10-05T00:00:00.000Z'),
                  },
                },
              ];
            }
            return [listRow()];
          })),
      },
      trackPerson: {
        groupBy: jest.fn().mockImplementation(({ where }: FindManyArgs) => {
          if (where?.role?.name === 'songwriter') {
            return [{ personId: 3, _count: { _all: 2 } }];
          }
          return [];
        }),
      },
      releasePerson: {
        groupBy: jest
          .fn()
          .mockResolvedValue([{ personId: 5, _count: { _all: 1 } }]),
      },
      person: {
        findMany: jest
          .fn()
          .mockImplementation(
            ({ where }: { where: { id: { in: number[] } } }) => {
              const names: Record<number, string> = {
                3: 'John Lennon',
                5: 'Robert Freeman',
              };
              return where.id.in.map((id) => ({
                id,
                name: names[id] ?? String(id),
              }));
            },
          ),
      },
      $connect: jest.fn(),
      $disconnect: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect({ message: 'Welcome to the API!' });
  });

  it('/tracks (GET) filters person and role together', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ person: 'John Lennon', role: 'vocal', year: 1962 })
      .expect(200)
      .expect({
        total: 1,
        page: 1,
        pageSize: 50,
        years: [1962],
        formats: ['Single'],
        tracks: [
          {
            id: 10,
            title: 'Love Me Do',
            artist: 'The Beatles',
            number: 1,
            release: {
              title: 'Love Me Do',
              format: 'Single',
              year: 1962,
              catalogCode: 'BE-S-01',
              icon: 'BE',
              path: 'beatles',
              category: 'Beatles',
            },
          },
        ],
      });
  });

  it('/tracks (GET) filters artwork by person at the release level', async () => {
    await request(app.getHttpServer())
      .get('/tracks')
      .query({ person: 'Robert Freeman', roleGroup: 'artwork' })
      .expect(200);

    expect(count).toHaveBeenCalledWith({
      where: {
        OR: [
          {
            release: {
              credits: { some: { person: { name: 'Robert Freeman' } } },
            },
          },
        ],
      },
    });
  });

  it('/tracks (GET) accepts exact release, artist, and original filters', async () => {
    await request(app.getHttpServer())
      .get('/tracks')
      .query({
        catalogCode: 'BE-A-01',
        artist: 'The Beatles',
        original: 'Carl Perkins',
      })
      .expect(200);

    expect(count).toHaveBeenCalledWith({
      where: {
        release: { catalogCode: 'BE-A-01' },
        artist: 'The Beatles',
        originals: { some: { name: 'Carl Perkins' } },
      },
    });
  });

  it('/tracks (GET) returns 400 when roleGroup is unknown', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ roleGroup: 'unknown' })
      .expect(400);
  });

  it('/tracks (GET) returns 400 when format is unknown', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ format: 'Cassette' })
      .expect(400);
  });

  it('/tracks (GET) returns 400 when sort is unknown', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ sort: 'catalog' })
      .expect(400);
  });

  it('/tracks (GET) returns 400 when page is less than 1', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ page: 0 })
      .expect(400);
  });

  it('/tracks (GET) returns 400 when year is not an integer', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ year: 'sixty-two' })
      .expect(400);
  });

  it('/tracks (GET) accepts sort=title', async () => {
    await request(app.getHttpServer())
      .get('/tracks')
      .query({ sort: 'title' })
      .expect(200);

    expect(trackFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ title: 'asc' }, { id: 'asc' }],
      }),
    );
  });

  it('/tracks/count (GET)', () => {
    return request(app.getHttpServer())
      .get('/tracks/count')
      .expect(200)
      .expect({ total: 1 });
  });

  it.each([
    ['BE-A-01', 'Album'],
    ['BE-S-02', 'Single'],
  ])(
    '/tracks/release (GET) distinguishes %s from a same-named release',
    (catalogCode, format) => {
      return request(app.getHttpServer())
        .get('/tracks/release')
        .query({ catalogCode })
        .expect(200)
        .expect({ title: 'Please Please Me', format });
    },
  );

  it('/tracks/release (GET) returns 404 for an unknown release', () => {
    return request(app.getHttpServer())
      .get('/tracks/release')
      .query({ catalogCode: 'NOT-A-RELEASE' })
      .expect(404);
  });

  it('/tracks/release (GET) returns 400 for a missing code', () => {
    return request(app.getHttpServer()).get('/tracks/release').expect(400);
  });

  it('/tracks/releases (GET)', () => {
    return request(app.getHttpServer())
      .get('/tracks/releases')
      .expect(200)
      .expect({
        releases: [
          {
            catalogCode: 'BE-A-01',
            title: 'Please Please Me',
            format: 'Album',
            releaseDate: '1963-03-22',
            year: 1963,
            label: 'Parlophone',
            country: 'UK',
            category: 'Beatles',
            path: 'beatles',
            icon: 'BE',
          },
          {
            catalogCode: 'BE-S-01',
            title: 'Love Me Do',
            format: 'Single',
            releaseDate: '1962-10-05',
            year: 1962,
            label: 'Parlophone',
            country: 'UK',
            category: 'Beatles',
            path: 'beatles',
            icon: 'BE',
          },
        ],
      });
  });

  it('/tracks/stats (GET)', () => {
    return request(app.getHttpServer())
      .get('/tracks/stats')
      .expect(200)
      .expect({
        years: [
          { year: 1962, Album: 0, Single: 1, EP: 0 },
          { year: 1963, Album: 1, Single: 0, EP: 0 },
        ],
        categories: [{ path: 'beatles', category: 'Beatles', count: 2 }],
        covers: { self: 1, cover: 1 },
        peopleByRole: [
          {
            role: 'songwriter',
            people: [{ name: 'John Lennon', count: 2 }],
          },
          { role: 'vocal', people: [] },
          { role: 'performance', people: [] },
          { role: 'producer', people: [] },
          { role: 'engineer', people: [] },
          {
            role: 'artwork',
            people: [{ name: 'Robert Freeman', count: 1 }],
          },
          { role: 'film director', people: [] },
          { role: 'mv director', people: [] },
        ],
      });
  });

  it('/tracks/stats (GET) filters by category', async () => {
    await request(app.getHttpServer())
      .get('/tracks/stats')
      .query({ category: 'beatles' })
      .expect(200);

    expect(releaseFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { path: 'beatles' },
      }),
    );
  });

  it('/tracks/:id (GET)', () => {
    return request(app.getHttpServer())
      .get('/tracks/10')
      .expect(200)
      .expect({
        id: 10,
        title: 'Love Me Do',
        artist: 'The Beatles',
        originals: [{ name: 'The Beatles' }],
        songwriters: [
          {
            person: { id: 1, name: 'Lennon-McCartney' },
            billing: 'primary',
          },
        ],
        vocals: [
          { person: { id: 2, name: 'Paul McCartney' }, billing: 'primary' },
          { person: { id: 3, name: 'John Lennon' }, billing: 'secondary' },
        ],
        performers: [
          {
            person: { id: 3, name: 'John Lennon' },
            roles: ['vocals', 'harmonica'],
          },
          { person: { id: 2, name: 'Paul McCartney' }, roles: ['bass'] },
        ],
        producers: [
          { person: { id: 4, name: 'George Martin' }, billing: 'primary' },
        ],
        engineers: [],
        artwork: [
          {
            person: { id: 5, name: 'Robert Freeman' },
            roles: ['photography'],
          },
        ],
        filmDirectors: [],
        mvDirectors: [],
        release: {
          catalogCode: 'BE-S-01',
          title: 'Love Me Do',
          format: 'Single',
          releaseDate: '1962-10-05',
          year: 1962,
          label: 'Parlophone',
          country: 'UK',
          category: 'Beatles',
          icon: 'BE',
          path: 'beatles',
        },
        disc: 1,
        side: 'A',
        number: 1,
        remarks: '備考 / そのまま',
        source: null,
      });
  });

  it('/tracks/:id (GET) returns 404 when the track is missing', () => {
    return request(app.getHttpServer()).get('/tracks/999').expect(404);
  });

  it('/tracks/:id (GET) returns 400 when the id is not an integer', () => {
    return request(app.getHttpServer()).get('/tracks/abc').expect(400);
  });
});

function releaseRows() {
  return [
    {
      catalogCode: 'BE-A-01',
      title: 'Please Please Me',
      format: 'Album' as const,
      releaseDate: new Date('1963-03-22T00:00:00.000Z'),
      country: 'UK',
      category: 'Beatles',
      path: 'beatles',
      icon: 'BE',
      label: { name: 'Parlophone' },
    },
    {
      catalogCode: 'BE-S-01',
      title: 'Love Me Do',
      format: 'Single' as const,
      releaseDate: new Date('1962-10-05T00:00:00.000Z'),
      country: 'UK',
      category: 'Beatles',
      path: 'beatles',
      icon: 'BE',
      label: { name: 'Parlophone' },
    },
  ];
}

function listRow() {
  return {
    id: 10,
    title: 'Love Me Do',
    artist: 'The Beatles',
    number: 1,
    release: {
      title: 'Love Me Do',
      format: 'Single',
      releaseDate: new Date('1962-10-05T00:00:00.000Z'),
      catalogCode: 'BE-S-01',
      icon: 'BE',
      path: 'beatles',
      category: 'Beatles',
    },
  };
}

function person(id: number, name: string) {
  return { id, name, profile: 'hidden' };
}

function trackRow() {
  return {
    id: 10,
    releaseId: 1,
    title: 'Love Me Do',
    artist: 'The Beatles',
    disc: 1,
    side: 'A',
    number: 1,
    remarks: '備考 / そのまま',
    source: '-',
    originals: [{ id: 1, trackId: 10, name: 'The Beatles' }],
    credits: [
      credit(3, 'John Lennon', 1, 'vocals', 'primary', 0),
      credit(3, 'John Lennon', 2, 'harmonica', 'primary', 1),
      credit(2, 'Paul McCartney', 3, 'bass', 'primary', 2),
      credit(2, 'Paul McCartney', 4, 'vocal', 'primary', 3),
      credit(3, 'John Lennon', 4, 'vocal', 'secondary', 4),
      credit(1, 'Lennon-McCartney', 5, 'songwriter', 'primary', 5),
      credit(4, 'George Martin', 6, 'producer', 'primary', 6),
    ],
    release: {
      id: 1,
      catalogCode: 'BE-S-01',
      title: 'Love Me Do',
      format: 'Single',
      releaseDate: new Date('1962-10-05T00:00:00.000Z'),
      labelId: 1,
      country: 'UK',
      category: 'Beatles',
      icon: 'BE',
      path: 'beatles',
      label: { id: 1, name: 'Parlophone' },
      credits: [
        {
          releaseId: 1,
          personId: 5,
          roleId: 7,
          position: 0,
          person: person(5, 'Robert Freeman'),
          role: { id: 7, name: 'photography' },
        },
      ],
    },
  };
}

function credit(
  personId: number,
  name: string,
  roleId: number,
  role: string,
  billing: 'primary' | 'secondary',
  position: number,
) {
  return {
    trackId: 10,
    personId,
    roleId,
    billing,
    position,
    person: person(personId, name),
    role: { id: roleId, name: role },
  };
}
