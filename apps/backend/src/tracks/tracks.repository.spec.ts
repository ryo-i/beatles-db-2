import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { TracksRepository } from './tracks.repository';

describe('TracksRepository', () => {
  let repository: TracksRepository;
  let findUnique: jest.Mock;
  let findRelease: jest.Mock;
  let count: jest.Mock;
  let findMany: jest.Mock;
  let releaseFindMany: jest.Mock;
  let trackPersonGroupBy: jest.Mock;
  let releasePersonGroupBy: jest.Mock;
  let personFindMany: jest.Mock;

  beforeEach(async () => {
    findUnique = jest.fn().mockResolvedValue(null);
    findRelease = jest.fn();
    count = jest.fn().mockResolvedValue(0);
    findMany = jest.fn().mockResolvedValue([]);
    releaseFindMany = jest.fn().mockResolvedValue([]);
    trackPersonGroupBy = jest.fn().mockResolvedValue([]);
    releasePersonGroupBy = jest.fn().mockResolvedValue([]);
    personFindMany = jest.fn().mockResolvedValue([]);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksRepository,
        {
          provide: PrismaService,
          useValue: {
            track: { findUnique, count, findMany },
            release: { findUnique: findRelease, findMany: releaseFindMany },
            trackPerson: { groupBy: trackPersonGroupBy },
            releasePerson: { groupBy: releasePersonGroupBy },
            person: { findMany: personFindMany },
          },
        },
      ],
    }).compile();
    repository = module.get(TracksRepository);
  });

  it('looks up the release independently of track filters', async () => {
    const release = { title: 'Please Please Me', format: 'Album' };
    findRelease.mockResolvedValue(release);

    await expect(repository.findRelease('BE-A-01')).resolves.toEqual(release);
    expect(findRelease).toHaveBeenCalledWith({
      where: { catalogCode: 'BE-A-01' },
      select: { title: true, format: true },
    });
  });

  it('lists releases as Album then Single then EP by date', async () => {
    releaseFindMany.mockResolvedValue([
      {
        catalogCode: 'BE-S-01',
        title: 'Love Me Do',
        format: 'Single',
        releaseDate: new Date('1962-10-05T00:00:00.000Z'),
        country: 'UK',
        category: 'Beatles',
        path: 'beatles',
        icon: 'BE',
        label: { name: 'Parlophone' },
      },
      {
        catalogCode: 'BE-E-01',
        title: 'Twist and Shout',
        format: 'EP',
        releaseDate: new Date('1963-07-12T00:00:00.000Z'),
        country: 'UK',
        category: 'Beatles',
        path: 'beatles',
        icon: 'BE',
        label: { name: 'Parlophone' },
      },
      {
        catalogCode: 'BE-A-01',
        title: 'Please Please Me',
        format: 'Album',
        releaseDate: new Date('1963-03-22T00:00:00.000Z'),
        country: 'UK',
        category: 'Beatles',
        path: 'beatles',
        icon: 'BE',
        label: { name: 'Parlophone' },
      },
    ]);

    await expect(repository.findReleases({})).resolves.toEqual({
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
        {
          catalogCode: 'BE-E-01',
          title: 'Twist and Shout',
          format: 'EP',
          releaseDate: '1963-07-12',
          year: 1963,
          label: 'Parlophone',
          country: 'UK',
          category: 'Beatles',
          path: 'beatles',
          icon: 'BE',
        },
      ],
    });
    expect(releaseFindMany).toHaveBeenCalledWith({
      where: {},
      orderBy: [
        { format: 'asc' },
        { releaseDate: 'asc' },
        { catalogCode: 'asc' },
      ],
      select: {
        catalogCode: true,
        title: true,
        format: true,
        releaseDate: true,
        country: true,
        category: true,
        path: true,
        icon: true,
        label: { select: { name: true } },
      },
    });
  });

  it('orders by id, newest release date, or title', async () => {
    await repository.findList({ page: 1 });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { id: 'asc' } }),
    );

    await repository.findList({ sort: 'newest', page: 1 });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [
          { release: { releaseDate: 'desc' } },
          { release: { catalogCode: 'asc' } },
          { disc: 'asc' },
          { side: 'asc' },
          { number: 'asc' },
        ],
      }),
    );

    await repository.findList({ sort: 'title', page: 1 });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ title: 'asc' }, { id: 'asc' }],
      }),
    );
  });

  it('combines exact item filters, free text, and person and role on the same credit', async () => {
    await repository.findList({
      category: 'beatles',
      year: 1962,
      format: 'Single',
      catalogCode: 'BE-S-01',
      artist: 'The Beatles',
      original: 'Carl Perkins',
      q: 'love',
      person: 'John Lennon',
      role: 'vocal',
      page: 1,
    });

    expect(count).toHaveBeenCalledWith({
      where: {
        release: {
          path: 'beatles',
          format: 'Single',
          catalogCode: 'BE-S-01',
          releaseDate: {
            gte: new Date(Date.UTC(1962, 0, 1)),
            lt: new Date(Date.UTC(1963, 0, 1)),
          },
        },
        artist: 'The Beatles',
        originals: { some: { name: 'Carl Perkins' } },
        AND: [
          {
            OR: [
              { title: { contains: 'love', mode: 'insensitive' } },
              { artist: { contains: 'love', mode: 'insensitive' } },
              { remarks: { contains: 'love', mode: 'insensitive' } },
              {
                originals: {
                  some: { name: { contains: 'love', mode: 'insensitive' } },
                },
              },
              {
                credits: {
                  some: {
                    person: {
                      name: { contains: 'love', mode: 'insensitive' },
                    },
                  },
                },
              },
              {
                credits: {
                  some: {
                    role: { name: { contains: 'love', mode: 'insensitive' } },
                  },
                },
              },
              { release: { title: { contains: 'love', mode: 'insensitive' } } },
              {
                release: { country: { contains: 'love', mode: 'insensitive' } },
              },
              {
                release: {
                  label: { name: { contains: 'love', mode: 'insensitive' } },
                },
              },
              {
                release: {
                  credits: {
                    some: {
                      person: {
                        name: { contains: 'love', mode: 'insensitive' },
                      },
                    },
                  },
                },
              },
              {
                release: {
                  credits: {
                    some: {
                      role: { name: { contains: 'love', mode: 'insensitive' } },
                    },
                  },
                },
              },
            ],
          },
          {
            OR: [
              {
                credits: {
                  some: {
                    person: { name: 'John Lennon' },
                    role: { name: 'vocal' },
                  },
                },
              },
              {
                release: {
                  credits: {
                    some: {
                      person: { name: 'John Lennon' },
                      role: { name: 'vocal' },
                    },
                  },
                },
              },
            ],
          },
        ],
      },
    });
  });

  it('limits performance to the person’s non-billed track credits', async () => {
    await repository.findList({
      person: 'John Lennon',
      roleGroup: 'performance',
      page: 1,
    });

    const where = {
      OR: [
        {
          credits: {
            some: {
              person: { name: 'John Lennon' },
              role: {
                name: {
                  notIn: [
                    'vocal',
                    'songwriter',
                    'producer',
                    'engineer',
                    'film director',
                    'mv director',
                  ],
                },
              },
            },
          },
        },
      ],
    };
    expect(count).toHaveBeenCalledWith({ where });
    expect(findMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ where }),
    );
  });

  it('limits artwork to release credits without dropping release filters', async () => {
    await repository.findList({
      person: 'Robert Freeman',
      roleGroup: 'artwork',
      format: 'Album',
      page: 1,
    });

    expect(count).toHaveBeenCalledWith({
      where: {
        release: { format: 'Album' },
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

  it('applies an exact role and the performance group to the same credit', async () => {
    await repository.findList({
      person: 'John Lennon',
      role: 'harmonica',
      roleGroup: 'performance',
      page: 1,
    });

    const countCalls = count.mock.calls as Array<
      [
        {
          where: {
            OR: Array<{
              credits: {
                some: {
                  person: { name: string };
                  role: { name: { equals: string; notIn: string[] } };
                };
              };
            }>;
          };
        },
      ]
    >;
    const countArg = countCalls[0]?.[0];
    expect(countArg).toBeDefined();
    expect(countArg?.where.OR[0]?.credits.some.person.name).toBe('John Lennon');
    expect(countArg?.where.OR[0]?.credits.some.role.name.equals).toBe(
      'harmonica',
    );
    expect(countArg?.where.OR[0]?.credits.some.role.name.notIn).toEqual(
      expect.arrayContaining(['vocal', 'songwriter']),
    );
  });

  it('loads one track with credits and artwork in seed order', async () => {
    await repository.findById(10);

    expect(findUnique).toHaveBeenCalledWith({
      where: { id: 10 },
      include: {
        originals: { orderBy: { id: 'asc' } },
        credits: {
          orderBy: { position: 'asc' },
          include: {
            person: { select: { id: true, name: true } },
            role: { select: { name: true } },
          },
        },
        release: {
          include: {
            label: { select: { name: true } },
            credits: {
              orderBy: { position: 'asc' },
              include: {
                person: { select: { id: true, name: true } },
                role: { select: { name: true } },
              },
            },
          },
        },
      },
    });
  });

  it('aggregates years, categories, and people by role with その他', async () => {
    releaseFindMany.mockResolvedValue([
      {
        format: 'Single',
        releaseDate: new Date('1963-01-01T00:00:00.000Z'),
        path: 'beatles',
        category: 'Beatles',
      },
      {
        format: 'Album',
        releaseDate: new Date('1963-03-22T00:00:00.000Z'),
        path: 'beatles',
        category: 'Beatles',
      },
      {
        format: 'Single',
        releaseDate: new Date('1969-01-01T00:00:00.000Z'),
        path: 'john-yoko',
        category: 'John & Yoko',
      },
    ]);
    findMany.mockResolvedValue([
      { originals: [{ name: 'The Beatles' }] },
      { originals: [{ name: 'Carl Perkins' }] },
      { originals: [] },
    ]);
    trackPersonGroupBy.mockResolvedValue(
      Array.from({ length: 12 }, (_, index) => ({
        personId: index + 1,
        _count: { _all: 12 - index },
      })),
    );
    releasePersonGroupBy.mockResolvedValue([
      { personId: 99, _count: { _all: 5 } },
    ]);
    personFindMany.mockImplementation(
      ({ where }: { where: { id: { in: number[] } } }) => {
        const ids = where.id.in;
        return ids.map((id) =>
          id === 99
            ? { id, name: 'Robert Freeman' }
            : { id, name: `Person ${id}` },
        );
      },
    );

    const stats = await repository.findStats({});
    expect(stats.years).toEqual([
      { year: 1963, Album: 1, Single: 1, EP: 0 },
      { year: 1969, Album: 0, Single: 1, EP: 0 },
    ]);
    expect(stats.categories).toEqual([
      { path: 'beatles', category: 'Beatles', count: 2 },
      { path: 'john-yoko', category: 'John & Yoko', count: 1 },
    ]);
    expect(stats.covers).toEqual({ self: 2, cover: 1 });
    expect(stats.peopleByRole.map((row) => row.role)).toEqual([
      'songwriter',
      'vocal',
      'performance',
      'producer',
      'engineer',
      'artwork',
      'film director',
      'mv director',
    ]);
    expect(stats.peopleByRole[0].people).toEqual([
      ...Array.from({ length: 10 }, (_, index) => ({
        name: `Person ${index + 1}`,
        count: 12 - index,
      })),
      { name: 'その他', count: 3 },
    ]);
    expect(stats.peopleByRole[5].people).toEqual([
      { name: 'Robert Freeman', count: 5 },
    ]);
  });
});
