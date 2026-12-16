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

export type TrackReleaseSummary = Pick<TrackListItem['release'], 'title' | 'format'>;
