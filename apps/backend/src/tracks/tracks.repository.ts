import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TrackRecord } from './track';

const trackInclude = {
  originals: { orderBy: { id: 'asc' as const } },
  credits: {
    orderBy: { position: 'asc' as const },
    include: {
      person: { select: { id: true, name: true } },
      role: { select: { name: true } },
    },
  },
  release: {
    include: {
      label: { select: { name: true } },
      credits: {
        orderBy: { position: 'asc' as const },
        include: {
          person: { select: { id: true, name: true } },
          role: { select: { name: true } },
        },
      },
    },
  },
} satisfies Prisma.TrackInclude;

type TrackRow = Prisma.TrackGetPayload<{ include: typeof trackInclude }>;

@Injectable()
export class TracksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number): Promise<TrackRecord | null> {
    const track = await this.prisma.track.findUnique({
      where: { id },
      include: trackInclude,
    });
    return track ? toRecord(track) : null;
  }
}

function toRecord(track: TrackRow): TrackRecord {
  return {
    id: track.id,
    title: track.title,
    artist: track.artist,
    disc: track.disc,
    side: track.side,
    number: track.number,
    remarks: track.remarks,
    source: track.source,
    originals: track.originals.map((original) => ({ name: original.name })),
    credits: track.credits.map((credit) => ({
      person: { id: credit.person.id, name: credit.person.name },
      role: credit.role.name,
      billing: credit.billing,
    })),
    release: {
      catalogCode: track.release.catalogCode,
      title: track.release.title,
      format: track.release.format,
      releaseDate: track.release.releaseDate,
      label: track.release.label.name,
      country: track.release.country,
      category: track.release.category,
      icon: track.release.icon,
      path: track.release.path,
      artwork: track.release.credits.map((credit) => ({
        person: { id: credit.person.id, name: credit.person.name },
        role: credit.role.name,
      })),
    },
  };
}
