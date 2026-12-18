/**
 * 曲詳細で返す人物。profile は含めない。
 */
export type TrackPerson = {
  id: number;
  name: string;
};

export type Billing = 'primary' | 'secondary';

export const BILLED_ROLE_NAMES: readonly string[] = [
  'vocal',
  'songwriter',
  'producer',
  'engineer',
  'film director',
  'mv director',
];

export const TRACK_ROLE_GROUPS = ['performance', 'artwork'] as const;
export type TrackRoleGroup = (typeof TRACK_ROLE_GROUPS)[number];

export type BilledCredit = {
  person: TrackPerson;
  billing: Billing;
};

export type RoleCredit = {
  person: TrackPerson;
  roles: string[];
};

export type TrackCredit = {
  person: TrackPerson;
  role: string;
  billing: Billing;
};

export type ReleaseCredit = {
  person: TrackPerson;
  role: string;
};

/**
 * Repository が返す、テーブルの1曲。並びは seed の順。
 */
export type TrackRecord = {
  id: number;
  title: string;
  artist: string;
  disc: number;
  side: string;
  number: number;
  remarks: string;
  source: string;
  originals: { name: string }[];
  credits: TrackCredit[];
  release: {
    catalogCode: string;
    title: string;
    format: 'Album' | 'Single' | 'EP';
    releaseDate: Date;
    label: string;
    country: string;
    category: string;
    icon: string;
    path: string;
    artwork: ReleaseCredit[];
  };
};

/**
 * GET /tracks/:id のレスポンス。形は docs/track-detail.md。
 */
export type TrackDetail = {
  id: number;
  title: string;
  artist: string;
  originals: { name: string }[];
  songwriters: BilledCredit[];
  vocals: BilledCredit[];
  performers: RoleCredit[];
  producers: BilledCredit[];
  engineers: BilledCredit[];
  artwork: RoleCredit[];
  filmDirectors: BilledCredit[];
  mvDirectors: BilledCredit[];
  release: {
    catalogCode: string;
    title: string;
    format: 'Album' | 'Single' | 'EP';
    releaseDate: string;
    year: number;
    label: string;
    country: string;
    category: string;
    icon: string;
    path: string;
  };
  disc: number;
  side: string;
  number: number;
  remarks: string;
  source: string | null;
};

/** 省略時は発売日の古い順（id 昇順）。newest は新しい順、title は曲名 A→Z。 */
export const TRACK_LIST_SORTS = ['newest', 'title'] as const;
export type TrackListSort = (typeof TRACK_LIST_SORTS)[number];

export type TrackListQuery = {
  category?: string;
  year?: number;
  format?: 'Album' | 'Single' | 'EP';
  catalogCode?: string;
  artist?: string;
  original?: string;
  q?: string;
  person?: string;
  role?: string;
  roleGroup?: TrackRoleGroup;
  sort?: TrackListSort;
  page: number;
};

export type TrackListItem = {
  id: number;
  title: string;
  artist: string;
  number: number;
  release: {
    title: string;
    format: 'Album' | 'Single' | 'EP';
    year: number;
    catalogCode: string;
    icon: string;
    path: string;
    category: string;
  };
};

export type TrackList = {
  total: number;
  page: number;
  pageSize: number;
  years: number[];
  formats: Array<'Album' | 'Single' | 'EP'>;
  tracks: TrackListItem[];
};

export type TrackReleaseSummary = Pick<
  TrackListItem['release'],
  'title' | 'format'
>;

export type ReleaseListQuery = {
  category?: string;
};

export type ReleaseListItem = {
  catalogCode: string;
  title: string;
  format: 'Album' | 'Single' | 'EP';
  releaseDate: string;
  year: number;
  label: string;
  country: string;
  category: string;
  path: string;
  icon: string;
};

export type ReleaseList = {
  releases: ReleaseListItem[];
};

/** 作品一覧の節の順。Album → Single → EP。 */
export const RELEASE_LIST_FORMATS = ['Album', 'Single', 'EP'] as const;

/** 曲詳細のクレジット欄と同じ順。performance は billed 以外の演奏クレジット。 */
export const TRACK_STATS_ROLES = [
  'songwriter',
  'vocal',
  'performance',
  'producer',
  'engineer',
  'artwork',
  'film director',
  'mv director',
] as const;

export type TrackStatsRole = (typeof TRACK_STATS_ROLES)[number];

export type TrackStatsQuery = {
  category?: string;
};

export type TrackStatsYear = {
  year: number;
  Album: number;
  Single: number;
  EP: number;
};

export type TrackStatsCategory = {
  path: string;
  category: string;
  count: number;
};

export type TrackStatsPerson = {
  name: string;
  count: number;
};

export type TrackStatsPeopleRole = {
  role: TrackStatsRole;
  people: TrackStatsPerson[];
};

export type TrackStatsCovers = {
  self: number;
  cover: number;
};

export type TrackStats = {
  years: TrackStatsYear[];
  categories: TrackStatsCategory[];
  covers: TrackStatsCovers;
  peopleByRole: TrackStatsPeopleRole[];
};

export const TRACK_STATS_PEOPLE_TOP = 10;

/** ideas.md のカバー定義。これ以外のオリジナル名が付いた曲をカバーにする。 */
export const SELF_ORIGINAL_NAMES = [
  'The Beatles',
  'George Harrison',
  'John Lennon',
  'Paul McCartney',
  'Ringo Starr',
  'Yoko Ono',
  'Plastic Ono Band',
] as const;
