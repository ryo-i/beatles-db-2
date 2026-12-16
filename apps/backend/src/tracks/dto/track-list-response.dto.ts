import { ApiProperty, ApiSchema, PickType } from '@nestjs/swagger';

@ApiSchema({ name: 'TrackListRelease' })
export class TrackListReleaseDto {
  @ApiProperty({ example: 'Love Me Do' })
  title: string;

  @ApiProperty({ enum: ['Album', 'Single', 'EP'], example: 'Single' })
  format: 'Album' | 'Single' | 'EP';

  @ApiProperty({ example: 1962 })
  year: number;

  @ApiProperty({ example: 'BE-S-01' })
  catalogCode: string;

  @ApiProperty({ example: 'BE' })
  icon: string;

  @ApiProperty({ example: 'beatles' })
  path: string;

  @ApiProperty({ example: 'Beatles' })
  category: string;
}

@ApiSchema({ name: 'TrackReleaseSummary' })
export class TrackReleaseSummaryDto extends PickType(TrackListReleaseDto, [
  'title',
  'format',
]) {}

@ApiSchema({ name: 'TrackListItem' })
export class TrackListItemDto {
  @ApiProperty({ example: 10 })
  id: number;

  @ApiProperty({ example: 'Love Me Do' })
  title: string;

  @ApiProperty({ example: 'The Beatles' })
  artist: string;

  @ApiProperty({ example: 1 })
  number: number;

  @ApiProperty({ type: TrackListReleaseDto })
  release: TrackListReleaseDto;
}

@ApiSchema({ name: 'TrackList' })
export class TrackListResponseDto {
  @ApiProperty({ example: 370 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 50 })
  pageSize: number;

  @ApiProperty({ type: [Number], example: [1962, 1963] })
  years: number[];

  @ApiProperty({ enum: ['Album', 'Single', 'EP'], isArray: true })
  formats: Array<'Album' | 'Single' | 'EP'>;

  @ApiProperty({ type: [TrackListItemDto] })
  tracks: TrackListItemDto[];
}
