import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { TracksRepository } from './tracks.repository';

describe('TracksRepository', () => {
  let repository: TracksRepository;
  let findUnique: jest.Mock;

  beforeEach(async () => {
    findUnique = jest.fn().mockResolvedValue(null);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksRepository,
        {
          provide: PrismaService,
          useValue: { track: { findUnique } },
        },
      ],
    }).compile();
    repository = module.get(TracksRepository);
  });

  it('filters a person and a role on the same credit', async () => {
    const count = jest.fn().mockResolvedValue(0);
    const findMany = jest.fn().mockResolvedValue([]);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksRepository,
        {
          provide: PrismaService,
          useValue: { track: { count, findMany } },
        },
      ],
    }).compile();
    const listRepository = module.get(TracksRepository);

    await listRepository.findList({
      category: 'beatles',
      year: 1962,
      format: 'Single',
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
          releaseDate: {
            gte: new Date(Date.UTC(1962, 0, 1)),
            lt: new Date(Date.UTC(1963, 0, 1)),
          },
        },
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
