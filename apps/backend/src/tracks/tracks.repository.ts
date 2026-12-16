import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  BILLED_ROLE_NAMES,
  TrackList,
  TrackListQuery,
  TrackRecord,
  TrackReleaseSummary,
} from './track';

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

  countTracks(): Promise<number> {
    return this.prisma.track.count();
  }

  findRelease(catalogCode: string): Promise<TrackReleaseSummary | null> {
    return this.prisma.release.findUnique({
      where: { catalogCode },
      select: { title: true, format: true },
    });
  }

  async findById(id: number): Promise<TrackRecord | null> {
    const track = await this.prisma.track.findUnique({
      where: { id },
      include: trackInclude,
    });
    return track ? toRecord(track) : null;
  }

  async findList(query: TrackListQuery): Promise<TrackList> {
    const where = listWhere(query);
    const facetWhere = query.category
      ? { release: { path: query.category } }
      : {};
    const [total, rows, facets] = await Promise.all([
      this.prisma.track.count({ where }),
      this.prisma.track.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (query.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: listSelect,
      }),
      this.prisma.track.findMany({
        where: facetWhere,
        select: {
          release: { select: { format: true, releaseDate: true } },
        },
      }),
    ]);

    return {
      total,
      page: query.page,
      pageSize: PAGE_SIZE,
      years: yearsOf(facets),
      formats: formatsOf(facets),
      tracks: rows.map((row) => ({
        id: row.id,
        title: row.title,
        artist: row.artist,
        number: row.number,
        release: {
          title: row.release.title,
          format: row.release.format,
          year: row.release.releaseDate.getUTCFullYear(),
          catalogCode: row.release.catalogCode,
          icon: row.release.icon,
          path: row.release.path,
          category: row.release.category,
        },
      })),
    };
  }
}

const PAGE_SIZE = 50;

const listSelect = {
  id: true,
  title: true,
  artist: true,
  number: true,
  release: {
    select: {
      title: true,
      format: true,
      releaseDate: true,
      catalogCode: true,
      icon: true,
      path: true,
      category: true,
    },
  },
} satisfies Prisma.TrackSelect;

function textMatches(q: string): Prisma.TrackWhereInput[] {
  const contains = { contains: q, mode: 'insensitive' as const };
  return [
    { title: contains },
    { artist: contains },
    { remarks: contains },
    { originals: { some: { name: contains } } },
    { credits: { some: { person: { name: contains } } } },
    { credits: { some: { role: { name: contains } } } },
    { release: { title: contains } },
    { release: { country: contains } },
    { release: { label: { name: contains } } },
    {
      release: {
        credits: { some: { person: { name: contains } } },
      },
    },
    {
      release: {
        credits: { some: { role: { name: contains } } },
      },
    },
  ];
}

function listWhere(query: TrackListQuery): Prisma.TrackWhereInput {
  const release: Prisma.ReleaseWhereInput = {};
  if (query.category) {
    release.path = query.category;
  }
  if (query.format) {
    release.format = query.format;
  }
  if (query.catalogCode) {
    release.catalogCode = query.catalogCode;
  }
  if (query.year) {
    release.releaseDate = {
      gte: new Date(Date.UTC(query.year, 0, 1)),
      lt: new Date(Date.UTC(query.year + 1, 0, 1)),
    };
  }

  const where: Prisma.TrackWhereInput = {};
  if (Object.keys(release).length > 0) {
    where.release = release;
  }
  if (query.artist) {
    where.artist = query.artist;
  }
  if (query.original) {
    where.originals = { some: { name: query.original } };
  }
  const text = query.q ? textMatches(query.q) : undefined;
  const credits =
    query.person || query.role || query.roleGroup
      ? personRoleMatches(query)
      : undefined;
  if (text && credits) {
    where.AND = [{ OR: text }, { OR: credits }];
  } else if (text) {
    where.OR = text;
  } else if (credits) {
    where.OR = credits;
  }
  return where;
}

function personRoleMatches(query: TrackListQuery): Prisma.TrackWhereInput[] {
  const person = query.person ? { person: { name: query.person } } : {};
  const role = query.role ? { role: { name: query.role } } : {};
  const sameCredit = { ...person, ...role };
  const trackCredit = { credits: { some: sameCredit } };
  const releaseCredit = { release: { credits: { some: sameCredit } } };

  if (query.roleGroup === 'performance') {
    return [
      {
        credits: {
          some: {
            ...person,
            role: {
              name: {
                ...(query.role ? { equals: query.role } : {}),
                notIn: [...BILLED_ROLE_NAMES],
              },
            },
          },
        },
      },
    ];
  }
  if (query.roleGroup === 'artwork') {
    return [releaseCredit];
  }
  return [trackCredit, releaseCredit];
}

function yearsOf(facets: { release: { releaseDate: Date } }[]): number[] {
  return [
    ...new Set(facets.map((row) => row.release.releaseDate.getUTCFullYear())),
  ].sort((a, b) => a - b);
}

function formatsOf(
  facets: { release: { format: 'Album' | 'Single' | 'EP' } }[],
): Array<'Album' | 'Single' | 'EP'> {
  const present = new Set(facets.map((row) => row.release.format));
  return (['Album', 'Single', 'EP'] as const).filter((format) =>
    present.has(format),
  );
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
