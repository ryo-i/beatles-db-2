import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ name: 'TrackCount' })
export class TrackCountResponseDto {
  @ApiProperty({ example: 370 })
  total: number;
}
