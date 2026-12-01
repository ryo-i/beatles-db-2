import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ name: 'TrackCreditPerson' })
export class TrackCreditPersonDto {
  @ApiProperty({ example: 3 })
  id: number;

  @ApiProperty({ example: 'John Lennon' })
  name: string;
}

@ApiSchema({ name: 'BilledCredit' })
export class BilledCreditDto {
  @ApiProperty({ type: TrackCreditPersonDto })
  person: TrackCreditPersonDto;

  @ApiProperty({ enum: ['primary', 'secondary'], example: 'primary' })
  billing: 'primary' | 'secondary';
}

@ApiSchema({ name: 'RoleCredit' })
export class RoleCreditDto {
  @ApiProperty({ type: TrackCreditPersonDto })
  person: TrackCreditPersonDto;

  @ApiProperty({ type: [String], example: ['vocals', 'harmonica'] })
  roles: string[];
}

@ApiSchema({ name: 'TrackOriginal' })
export class TrackOriginalDto {
  @ApiProperty({ example: 'The Beatles' })
  name: string;
}

@ApiSchema({ name: 'TrackRelease' })
export class TrackReleaseDto {
  @ApiProperty({ example: 'BE-S-01' })
  catalogCode: string;

  @ApiProperty({ example: 'Love Me Do' })
  title: string;

  @ApiProperty({ enum: ['Album', 'Single', 'EP'], example: 'Single' })
  format: 'Album' | 'Single' | 'EP';

  @ApiProperty({ example: '1962-10-05' })
  releaseDate: string;

  @ApiProperty({ example: 1962 })
  year: number;

  @ApiProperty({ example: 'Parlophone' })
  label: string;

  @ApiProperty({ example: 'UK' })
  country: string;

  @ApiProperty({ example: 'Beatles' })
  category: string;

  @ApiProperty({ example: 'BE' })
  icon: string;

  @ApiProperty({ example: 'beatles' })
  path: string;
}

@ApiSchema({ name: 'TrackDetail' })
export class TrackDetailResponseDto {
  @ApiProperty({ example: 10 })
  id: number;

  @ApiProperty({ example: 'Love Me Do' })
  title: string;

  @ApiProperty({ example: 'The Beatles' })
  artist: string;

  @ApiProperty({ type: TrackOriginalDto, isArray: true })
  originals: TrackOriginalDto[];

  @ApiProperty({ type: BilledCreditDto, isArray: true })
  songwriters: BilledCreditDto[];

  @ApiProperty({ type: BilledCreditDto, isArray: true })
  vocals: BilledCreditDto[];

  @ApiProperty({ type: RoleCreditDto, isArray: true })
  performers: RoleCreditDto[];

  @ApiProperty({ type: BilledCreditDto, isArray: true })
  producers: BilledCreditDto[];

  @ApiProperty({ type: BilledCreditDto, isArray: true })
  engineers: BilledCreditDto[];

  @ApiProperty({ type: RoleCreditDto, isArray: true })
  artwork: RoleCreditDto[];

  @ApiProperty({ type: BilledCreditDto, isArray: true })
  filmDirectors: BilledCreditDto[];

  @ApiProperty({ type: BilledCreditDto, isArray: true })
  mvDirectors: BilledCreditDto[];

  @ApiProperty({ type: TrackReleaseDto })
  release: TrackReleaseDto;

  @ApiProperty({ example: 1 })
  disc: number;

  @ApiProperty({ example: 'A' })
  side: string;

  @ApiProperty({ example: 1 })
  number: number;

  @ApiProperty({ example: '備考 / そのまま' })
  remarks: string;

  @ApiProperty({ type: String, nullable: true, example: null })
  source: string | null;
}
