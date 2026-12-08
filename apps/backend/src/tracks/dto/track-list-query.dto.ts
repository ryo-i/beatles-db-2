import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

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

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}
