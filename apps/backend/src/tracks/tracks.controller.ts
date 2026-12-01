import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TrackDetailResponseDto } from './dto/track-detail-response.dto';
import { TracksService } from './tracks.service';

@ApiTags('tracks')
@Controller('tracks')
export class TracksController {
  constructor(private readonly tracksService: TracksService) {}

  /**
   * 曲詳細を取得するエンドポイントです。
   */
  @Get(':id')
  @ApiOperation({ summary: '曲詳細を取得する' })
  @ApiParam({ name: 'id', schema: { type: 'integer', example: 10 } })
  @ApiOkResponse({ type: TrackDetailResponseDto })
  @ApiNotFoundResponse({ description: '曲が見つからない' })
  async getTrack(@Param('id', ParseIntPipe) id: number) {
    return await this.tracksService.getTrack(id);
  }
}
