import { ApiProperty } from '@nestjs/swagger';
import { TRACK_STATS_ROLES, type TrackStatsRole } from '../track';

export class TrackStatsYearDto {
  @ApiProperty({ example: 1963 })
  year!: number;

  @ApiProperty({ example: 2 })
  Album!: number;

  @ApiProperty({ example: 4 })
  Single!: number;

  @ApiProperty({ example: 0 })
  EP!: number;
}

export class TrackStatsCategoryDto {
  @ApiProperty({ example: 'beatles' })
  path!: string;

  @ApiProperty({ example: 'Beatles' })
  category!: string;

  @ApiProperty({ example: 39 })
  count!: number;
}

export class TrackStatsPersonDto {
  @ApiProperty({ example: 'John Lennon' })
  name!: string;

  @ApiProperty({ example: 120 })
  count!: number;
}

export class TrackStatsPeopleRoleDto {
  @ApiProperty({ enum: [...TRACK_STATS_ROLES], example: 'songwriter' })
  role!: TrackStatsRole;

  @ApiProperty({ type: [TrackStatsPersonDto] })
  people!: TrackStatsPersonDto[];
}

export class TrackStatsCoversDto {
  @ApiProperty({ example: 320, description: '自作扱いの曲数' })
  self!: number;

  @ApiProperty({ example: 50, description: 'カバーの曲数' })
  cover!: number;
}

export class TrackStatsResponseDto {
  @ApiProperty({ type: [TrackStatsYearDto] })
  years!: TrackStatsYearDto[];

  @ApiProperty({ type: [TrackStatsCategoryDto] })
  categories!: TrackStatsCategoryDto[];

  @ApiProperty({ type: TrackStatsCoversDto })
  covers!: TrackStatsCoversDto;

  @ApiProperty({ type: [TrackStatsPeopleRoleDto] })
  peopleByRole!: TrackStatsPeopleRoleDto[];
}
