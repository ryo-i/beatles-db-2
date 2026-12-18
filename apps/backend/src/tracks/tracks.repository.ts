import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  BILLED_ROLE_NAMES,
  SELF_ORIGINAL_NAMES,
  TRACK_STATS_PEOPLE_TOP,
  TRACK_STATS_ROLES,
  RELEASE_LIST_FORMATS,
  ReleaseList,
  ReleaseListItem,
  ReleaseListQuery,
  TrackList,
  TrackListQuery,
  TrackRecord,
  TrackReleaseSummary,
  TrackStats,
  TrackStatsCovers,
  TrackStatsPerson,
  TrackStatsQuery,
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

  async findReleases(query: ReleaseListQuery): Promise<ReleaseList> {
    const rows = await this.prisma.release.findMany({
      where: query.category ? { path: query.category } : {},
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
    const formatRank = new Map(
      RELEASE_LIST_FORMATS.map((format, index) => [format, index]),
    );
    const releases = rows
      .map((row) => toReleaseListItem(row))
      .sort((left, right) => {
        const formatDiff =
          (formatRank.get(left.format) ?? 99) -
          (formatRank.get(right.format) ?? 99);
        if (formatDiff !== 0) {
          return formatDiff;
        }
        const dateDiff = left.releaseDate.localeCompare(right.releaseDate);
        if (dateDiff !== 0) {
          return dateDiff;
        }
        return left.catalogCode.localeCompare(right.catalogCode);
      });
    return { releases };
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
        orderBy: listOrderBy(query.sort),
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

  async findStats(query: TrackStatsQuery): Promise<TrackStats> {
    const releaseWhere: Prisma.ReleaseWhereInput = query.category
      ? { path: query.category }
      : {};
    const releases = await this.prisma.release.findMany({
      where: releaseWhere,
      select: {
        format: true,
        releaseDate: true,
        path: true,
        category: true,
      },
    });
    const [peopleByRole, covers] = await Promise.all([
      Promise.all(
        TRACK_STATS_ROLES.map(async (role) => ({
          role,
          people:
            role === 'artwork'
              ? await this.peopleFromReleaseCredits(releaseWhere)
              : role === 'performance'
                ? await this.peopleFromPerformanceCredits(query.category)
                : await this.peopleFromTrackCredits(role, query.category),
        })),
      ),
      this.countCovers(query.category),
    ]);

    return {
      years: yearsByFormat(releases),
      categories: categoriesOf(releases),
      covers,
      peopleByRole,
    };
  }

  private async countCovers(category?: string): Promise<TrackStatsCovers> {
    const selfNames = new Set<string>(SELF_ORIGINAL_NAMES);
    const tracks = await this.prisma.track.findMany({
      where: category ? { release: { path: category } } : {},
      select: { originals: { select: { name: true } } },
    });
    let self = 0;
    let cover = 0;
    for (const track of tracks) {
      const isCover = track.originals.some(
        (original) => !selfNames.has(original.name),
      );
      if (isCover) {
        cover += 1;
      } else {
        self += 1;
      }
    }
    return { self, cover };
  }

  private async peopleFromTrackCredits(
    role: string,
    category?: string,
  ): Promise<TrackStatsPerson[]> {
    const groups = await this.prisma.trackPerson.groupBy({
      by: ['personId'],
      where: {
        role: { name: role },
        ...(category ? { track: { release: { path: category } } } : {}),
      },
      _count: { _all: true },
      orderBy: { _count: { personId: 'desc' } },
    });
    return this.toPeopleBars(groups);
  }

  private async peopleFromPerformanceCredits(
    category?: string,
  ): Promise<TrackStatsPerson[]> {
    const groups = await this.prisma.trackPerson.groupBy({
      by: ['personId'],
      where: {
        role: { name: { notIn: [...BILLED_ROLE_NAMES] } },
        ...(category ? { track: { release: { path: category } } } : {}),
      },
      _count: { _all: true },
      orderBy: { _count: { personId: 'desc' } },
    });
    return this.toPeopleBars(groups);
  }

  private async peopleFromReleaseCredits(
    releaseWhere: Prisma.ReleaseWhereInput,
  ): Promise<TrackStatsPerson[]> {
    const groups = await this.prisma.releasePerson.groupBy({
      by: ['personId'],
      where:
        Object.keys(releaseWhere).length > 0 ? { release: releaseWhere } : {},
      _count: { _all: true },
      orderBy: { _count: { personId: 'desc' } },
    });
    return this.toPeopleBars(groups);
  }

  private async toPeopleBars(
    groups: Array<{ personId: number; _count: { _all: number } }>,
  ): Promise<TrackStatsPerson[]> {
    if (groups.length === 0) {
      return [];
    }
    const top = groups.slice(0, TRACK_STATS_PEOPLE_TOP);
    const rest = groups.slice(TRACK_STATS_PEOPLE_TOP);
    const persons = await this.prisma.person.findMany({
      where: { id: { in: top.map((row) => row.personId) } },
      select: { id: true, name: true },
    });
    const nameById = new Map(persons.map((person) => [person.id, person.name]));
    const people = top.map((row) => ({
      name: nameById.get(row.personId) ?? String(row.personId),
      count: row._count._all,
    }));
    const other = rest.reduce((sum, row) => sum + row._count._all, 0);
    if (other > 0) {
      people.push({ name: 'その他', count: other });
    }
    return people;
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

function listOrderBy(
  sort: TrackListQuery['sort'],
):
  | Prisma.TrackOrderByWithRelationInput
  | Prisma.TrackOrderByWithRelationInput[] {
  if (sort === 'newest') {
    return [
      { release: { releaseDate: 'desc' } },
      { release: { catalogCode: 'asc' } },
      { disc: 'asc' },
      { side: 'asc' },
      { number: 'asc' },
    ];
  }
  if (sort === 'title') {
    return [{ title: 'asc' }, { id: 'asc' }];
  }
  return { id: 'asc' };
}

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

function yearsByFormat(
  releases: Array<{
    format: 'Album' | 'Single' | 'EP';
    releaseDate: Date;
  }>,
): TrackStats['years'] {
  const byYear = new Map<
    number,
    { year: number; Album: number; Single: number; EP: number }
  >();
  for (const release of releases) {
    const year = release.releaseDate.getUTCFullYear();
    const row = byYear.get(year) ?? {
      year,
      Album: 0,
      Single: 0,
      EP: 0,
    };
    row[release.format] += 1;
    byYear.set(year, row);
  }
  return [...byYear.values()].sort((a, b) => a.year - b.year);
}

function categoriesOf(
  releases: Array<{ path: string; category: string }>,
): TrackStats['categories'] {
  const byPath = new Map<
    string,
    { path: string; category: string; count: number }
  >();
  for (const release of releases) {
    const row = byPath.get(release.path) ?? {
      path: release.path,
      category: release.category,
      count: 0,
    };
    row.count += 1;
    byPath.set(release.path, row);
  }
  return [...byPath.values()].sort((a, b) => b.count - a.count);
}

function formatsOf(
  facets: { release: { format: 'Album' | 'Single' | 'EP' } }[],
): Array<'Album' | 'Single' | 'EP'> {
  const present = new Set(facets.map((row) => row.release.format));
  return (['Album', 'Single', 'EP'] as const).filter((format) =>
    present.has(format),
  );
}

function toReleaseListItem(row: {
  catalogCode: string;
  title: string;
  format: 'Album' | 'Single' | 'EP';
  releaseDate: Date;
  country: string;
  category: string;
  path: string;
  icon: string;
  label: { name: string };
}): ReleaseListItem {
  const releaseDate = row.releaseDate.toISOString().slice(0, 10);
  return {
    catalogCode: row.catalogCode,
    title: row.title,
    format: row.format,
    releaseDate,
    year: row.releaseDate.getUTCFullYear(),
    label: row.label.name,
    country: row.country,
    category: row.category,
    path: row.path,
    icon: row.icon,
  };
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
