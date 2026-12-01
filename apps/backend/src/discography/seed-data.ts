import { readFileSync } from 'fs';
import { join } from 'path';
import { ReleaseDraft, SheetRow, TrackDraft } from './parse-data';

export type SeedLabel = { name: string };
export type SeedPerson = { name: string };
export type SeedRole = { name: string };

export type SeedRelease = {
  catalogCode: string;
  title: string;
  format: 'Album' | 'Single' | 'EP';
  releaseDate: string;
  label: string;
  country: string;
  category: string;
  icon: string;
  path: string;
};

export type SeedTrack = {
  id: number;
  catalogCode: string;
  title: string;
  artist: string;
  disc: number;
  side: string;
  number: number;
  remarks: string;
  source: string;
};

export type SeedTrackCredit = {
  trackId: number;
  person: string;
  role: string;
  billing: 'primary' | 'secondary';
};

export type SeedReleaseCredit = {
  catalogCode: string;
  person: string;
  role: string;
};

export type SeedOriginal = {
  trackId: number;
  name: string;
};

export type SeedData = {
  labels: SeedLabel[];
  persons: SeedPerson[];
  roles: SeedRole[];
  releases: SeedRelease[];
  tracks: SeedTrack[];
  trackCredits: SeedTrackCredit[];
  releaseCredits: SeedReleaseCredit[];
  originals: SeedOriginal[];
};

export const SEED_FILES = {
  labels: 'labels.json',
  persons: 'persons.json',
  roles: 'roles.json',
  releases: 'releases.json',
  tracks: 'tracks.json',
  trackCredits: 'track-credits.json',
  releaseCredits: 'release-credits.json',
  originals: 'originals.json',
} as const;

export function sheetRows(file: { values: string[][] }): SheetRow[] {
  const [header, ...body] = file.values;
  return body.map((cells) =>
    Object.fromEntries(header.map((key, index) => [key, cells[index]])),
  );
}

export function readSheet(path: string): SheetRow[] {
  const file = JSON.parse(readFileSync(path, 'utf8')) as { values: string[][] };
  return sheetRows(file);
}

export function readSeed(dir: string): SeedData {
  const read = <T>(filename: string): T =>
    JSON.parse(readFileSync(join(dir, filename), 'utf8')) as T;

  return {
    labels: read(SEED_FILES.labels),
    persons: read(SEED_FILES.persons),
    roles: read(SEED_FILES.roles),
    releases: read(SEED_FILES.releases),
    tracks: read(SEED_FILES.tracks),
    trackCredits: read(SEED_FILES.trackCredits),
    releaseCredits: read(SEED_FILES.releaseCredits),
    originals: read(SEED_FILES.originals),
  };
}

export function toSeed(parsed: {
  releases: ReleaseDraft[];
  tracks: TrackDraft[];
}): SeedData {
  const personNames = new Set<string>();
  const roleNames = new Set<string>();
  for (const release of parsed.releases) {
    for (const credit of release.artwork) {
      personNames.add(credit.person);
      roleNames.add(credit.role);
    }
  }
  for (const track of parsed.tracks) {
    for (const credit of track.credits) {
      personNames.add(credit.person);
      roleNames.add(credit.role);
    }
  }

  return {
    labels: [...new Set(parsed.releases.map((release) => release.label))]
      .sort()
      .map((name) => ({ name })),
    persons: [...personNames].sort().map((name) => ({ name })),
    roles: [...roleNames].sort().map((name) => ({ name })),
    releases: parsed.releases.map((release) => ({
      catalogCode: release.catalogCode,
      title: release.title,
      format: release.format,
      releaseDate: release.releaseDate,
      label: release.label,
      country: release.country,
      category: release.category,
      icon: release.icon,
      path: release.path,
    })),
    tracks: parsed.tracks.map((track) => ({
      id: track.id,
      catalogCode: track.catalogCode,
      title: track.title,
      artist: track.artist,
      disc: track.disc,
      side: track.side,
      number: track.number,
      remarks: track.remarks,
      source: track.source,
    })),
    trackCredits: parsed.tracks.flatMap((track) =>
      track.credits.map((credit) => ({
        trackId: track.id,
        person: credit.person,
        role: credit.role,
        billing: credit.billing,
      })),
    ),
    releaseCredits: parsed.releases.flatMap((release) =>
      release.artwork.map((credit) => ({
        catalogCode: release.catalogCode,
        person: credit.person,
        role: credit.role,
      })),
    ),
    originals: parsed.tracks.flatMap((track) =>
      track.originals.map((name) => ({ trackId: track.id, name })),
    ),
  };
}

/**
 * seed のテーブル同士が名前と番号で紐づくことを確認する。
 * 壊れているときは、データベースを消す前に失敗させる。
 */
export function assertSeedLinks(seed: SeedData): void {
  const errors: string[] = [];
  const labels = new Set(seed.labels.map((label) => label.name));
  const persons = new Set(seed.persons.map((person) => person.name));
  const roles = new Set(seed.roles.map((role) => role.name));
  const catalogCodes = new Set(
    seed.releases.map((release) => release.catalogCode),
  );
  const trackIds = new Set(seed.tracks.map((track) => track.id));

  reportDuplicates(
    errors,
    'labels',
    seed.labels.map((label) => label.name),
  );
  reportDuplicates(
    errors,
    'persons',
    seed.persons.map((person) => person.name),
  );
  reportDuplicates(
    errors,
    'roles',
    seed.roles.map((role) => role.name),
  );
  reportDuplicates(
    errors,
    'releases',
    seed.releases.map((release) => release.catalogCode),
  );
  reportDuplicates(
    errors,
    'tracks',
    seed.tracks.map((track) => track.id),
  );

  for (const release of seed.releases) {
    if (!labels.has(release.label)) {
      errors.push(
        `release ${release.catalogCode} の label がありません: ${release.label}`,
      );
    }
  }
  for (const track of seed.tracks) {
    if (!catalogCodes.has(track.catalogCode)) {
      errors.push(
        `track ${track.id} の catalogCode がありません: ${track.catalogCode}`,
      );
    }
  }
  for (const credit of seed.trackCredits) {
    if (!trackIds.has(credit.trackId)) {
      errors.push(`track credit の trackId がありません: ${credit.trackId}`);
    }
    if (!persons.has(credit.person)) {
      errors.push(`track credit の person がありません: ${credit.person}`);
    }
    if (!roles.has(credit.role)) {
      errors.push(`track credit の role がありません: ${credit.role}`);
    }
  }
  for (const credit of seed.releaseCredits) {
    if (!catalogCodes.has(credit.catalogCode)) {
      errors.push(
        `release credit の catalogCode がありません: ${credit.catalogCode}`,
      );
    }
    if (!persons.has(credit.person)) {
      errors.push(`release credit の person がありません: ${credit.person}`);
    }
    if (!roles.has(credit.role)) {
      errors.push(`release credit の role がありません: ${credit.role}`);
    }
  }
  for (const original of seed.originals) {
    if (!trackIds.has(original.trackId)) {
      errors.push(`original の trackId がありません: ${original.trackId}`);
    }
  }

  if (errors.length === 0) {
    return;
  }
  const shown = errors.slice(0, 20);
  const rest = errors.length - shown.length;
  throw new Error(
    ['seed の紐づきが壊れています', ...shown, rest > 0 ? `ほか ${rest} 件` : '']
      .filter((line) => line !== '')
      .join('\n'),
  );
}

function reportDuplicates(
  errors: string[],
  label: string,
  values: Array<string | number>,
) {
  const seen = new Set<string | number>();
  const duplicates = new Set<string | number>();
  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    }
    seen.add(value);
  }
  for (const value of duplicates) {
    errors.push(`${label} が重複しています: ${value}`);
  }
}
