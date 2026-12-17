import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import {
  TRACK_LIST_SORTS,
  TRACK_ROLE_GROUPS,
  type TrackListSort,
  type TrackRoleGroup,
} from '../track';

export class TrackListQueryDto {
  @ApiPropertyOptional({ example: 'beatles', description: 'releases.path' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 1962 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  year?: number;

  @ApiPropertyOptional({ enum: ['Album', 'Single', 'EP'] })
  @IsOptional()
  @IsIn(['Album', 'Single', 'EP'])
  format?: 'Album' | 'Single' | 'EP';

  @ApiPropertyOptional({
    example: 'BE-A-01',
    description: 'リリースのカタログ番号の完全一致',
  })
  @IsOptional()
  @IsString()
  catalogCode?: string;

  @ApiPropertyOptional({
    example: 'The Beatles',
    description: '曲のアーティスト表記の完全一致',
  })
  @IsOptional()
  @IsString()
  artist?: string;

  @ApiPropertyOptional({
    example: 'Carl Perkins',
    description: 'オリジナル欄のいずれか1件の名前との完全一致',
  })
  @IsOptional()
  @IsString()
  original?: string;

  @ApiPropertyOptional({
    example: 'Love',
    description:
      '曲名、アーティスト、収録作品名、オリジナル、人物、役割、レーベル、国、備考',
  })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ example: 'John Lennon' })
  @IsOptional()
  @IsString()
  person?: string;

  @ApiPropertyOptional({ example: 'vocal' })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiPropertyOptional({
    enum: [...TRACK_ROLE_GROUPS],
    description:
      '曲詳細の欄で絞る。performance は演奏クレジット、artwork はリリースのアートワーク。person や role も指定した場合は同じクレジットに適用する。',
  })
  @IsOptional()
  @IsIn([...TRACK_ROLE_GROUPS])
  roleGroup?: TrackRoleGroup;

  @ApiPropertyOptional({
    enum: [...TRACK_LIST_SORTS],
    description:
      '並び。省略時は発売日の古い順（id 昇順）。newest は発売日の新しい順、title は曲名 A→Z。',
  })
  @IsOptional()
  @IsIn([...TRACK_LIST_SORTS])
  sort?: TrackListSort;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}
