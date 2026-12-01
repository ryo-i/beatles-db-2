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
