import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ name: 'ReleaseListItem' })
export class ReleaseListItemDto {
  @ApiProperty({ example: 'BE-A-01' })
  catalogCode: string;

  @ApiProperty({ example: 'Please Please Me' })
  title: string;

  @ApiProperty({ enum: ['Album', 'Single', 'EP'], example: 'Album' })
  format: 'Album' | 'Single' | 'EP';

  @ApiProperty({ example: '1963-03-22' })
  releaseDate: string;

  @ApiProperty({ example: 1963 })
  year: number;

  @ApiProperty({ example: 'Parlophone' })
  label: string;

  @ApiProperty({ example: 'UK' })
  country: string;

  @ApiProperty({ example: 'Beatles' })
  category: string;

  @ApiProperty({ example: 'beatles' })
  path: string;

  @ApiProperty({ example: 'BE' })
  icon: string;
}

@ApiSchema({ name: 'ReleaseList' })
export class TrackReleasesResponseDto {
  @ApiProperty({ type: [ReleaseListItemDto] })
  releases: ReleaseListItemDto[];
}
