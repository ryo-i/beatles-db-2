import { Injectable, NotFoundException } from '@nestjs/common';
import { TracksRepository } from './tracks.repository';
import {
  BILLED_ROLE_NAMES,
  BilledCredit,
  RoleCredit,
  TrackCredit,
  TrackDetail,
  ReleaseList,
  ReleaseListQuery,
  TrackList,
  TrackListQuery,
  TrackRecord,
  TrackReleaseSummary,
  TrackStats,
  TrackStatsQuery,
} from './track';

@Injectable()
export class TracksService {
  constructor(private readonly tracksRepository: TracksRepository) {}

  /**
   * 曲詳細を取得します。無いときは 404 です。
   */
  async getTrack(id: number): Promise<TrackDetail> {
    const track = await this.tracksRepository.findById(id);
    if (!track) {
      throw new NotFoundException('Track not found');
    }
    return toDetail(track);
  }

  async getRelease(catalogCode: string): Promise<TrackReleaseSummary> {
    const release = await this.tracksRepository.findRelease(catalogCode);
    if (!release) {
      throw new NotFoundException('Release not found');
    }
    return release;
  }

  /**
   * 曲一覧を絞って返します。条件は同時に適用します。
   * 人物と役割は、曲かリリースの同じクレジットにあるときだけ残します。
   */
  async getTracks(query: TrackListQuery): Promise<TrackList> {
    return await this.tracksRepository.findList(query);
  }

  /**
   * 曲数を返します。前後の曲の端を画面が決めるために使います。
   */
  async countTracks(): Promise<number> {
    return await this.tracksRepository.countTracks();
  }

  /**
   * Charts 用の集計を返します。年×形式、カテゴリ、カバー率、人物×役割です。
   */
  async getStats(query: TrackStatsQuery): Promise<TrackStats> {
    return await this.tracksRepository.findStats(query);
  }

  /**
   * 作品一覧を返します。形式は Album → Single → EP、各形式内は発売日順です。
   */
  async getReleases(query: ReleaseListQuery): Promise<ReleaseList> {
    return await this.tracksRepository.findReleases(query);
  }
}

function toDetail(track: TrackRecord): TrackDetail {
  const releaseDate = track.release.releaseDate.toISOString().slice(0, 10);
  return {
    id: track.id,
    title: track.title,
    artist: track.artist,
    originals: track.originals,
    songwriters: billed(track.credits, 'songwriter'),
    vocals: billed(track.credits, 'vocal'),
    performers: groupByPerson(
      track.credits.filter(
        (credit) => !BILLED_ROLE_NAMES.includes(credit.role),
      ),
    ),
    producers: billed(track.credits, 'producer'),
    engineers: billed(track.credits, 'engineer'),
    artwork: groupByPerson(track.release.artwork),
    filmDirectors: billed(track.credits, 'film director'),
    mvDirectors: billed(track.credits, 'mv director'),
    release: {
      catalogCode: track.release.catalogCode,
      title: track.release.title,
      format: track.release.format,
      releaseDate,
      year: track.release.releaseDate.getUTCFullYear(),
      label: track.release.label,
      country: track.release.country,
      category: track.release.category,
      icon: track.release.icon,
      path: track.release.path,
    },
    disc: track.disc,
    side: track.side,
    number: track.number,
    remarks: track.remarks,
    source: presentSource(track.source),
  };
}

function billed(credits: TrackCredit[], role: string): BilledCredit[] {
  return credits
    .filter((credit) => credit.role === role)
    .map((credit) => ({ person: credit.person, billing: credit.billing }));
}

function groupByPerson(
  credits: { person: TrackCredit['person']; role: string }[],
): RoleCredit[] {
  const groups: RoleCredit[] = [];
  const indexByPerson = new Map<number, number>();
  for (const credit of credits) {
    const index = indexByPerson.get(credit.person.id);
    if (index === undefined) {
      indexByPerson.set(credit.person.id, groups.length);
      groups.push({ person: credit.person, roles: [credit.role] });
      continue;
    }
    groups[index].roles.push(credit.role);
  }
  return groups;
}

function presentSource(source: string): string | null {
  const trimmed = source.trim();
  if (trimmed === '' || trimmed === '-' || trimmed === '–') {
    return null;
  }
  return source;
}
