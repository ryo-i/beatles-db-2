import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class TrackReleasesQueryDto {
  @ApiPropertyOptional({ example: 'beatles', description: 'releases.path' })
  @IsOptional()
  @IsString()
  category?: string;
}
