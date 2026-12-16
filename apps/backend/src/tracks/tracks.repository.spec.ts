import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { TracksRepository } from './tracks.repository';

describe('TracksRepository', () => {
  let repository: TracksRepository;
  let findUnique: jest.Mock;
  let findRelease: jest.Mock;
  let count: jest.Mock;
  let findMany: jest.Mock;

  beforeEach(async () => {
    findUnique = jest.fn().mockResolvedValue(null);
    findRelease = jest.fn();
    count = jest.fn().mockResolvedValue(0);
    findMany = jest.fn().mockResolvedValue([]);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksRepository,
        {
          provide: PrismaService,
          useValue: {
            track: { findUnique, count, findMany },
            release: { findUnique: findRelease },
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

    expect(count).toHaveBeenCalledWith({
      where: {
        OR: [
          {
            credits: {
              some: {
                person: { name: 'John Lennon' },
                role: {
                  name: {
                    equals: 'harmonica',
                    notIn: expect.arrayContaining(['vocal', 'songwriter']),
                  },
                },
              },
            },
          },
        ],
      },
    });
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
});
