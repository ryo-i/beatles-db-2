import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TrackDetailResponseDto } from './dto/track-detail-response.dto';
import { TrackListQueryDto } from './dto/track-list-query.dto';
import { TrackCountResponseDto } from './dto/track-count-response.dto';
import { TrackListResponseDto } from './dto/track-list-response.dto';
import { TracksService } from './tracks.service';

@ApiTags('tracks')
@Controller('tracks')
export class TracksController {
  constructor(private readonly tracksService: TracksService) {}

  /**
   * 曲一覧を絞って返すエンドポイントです。
   */
  @Get()
  @ApiOperation({ summary: '曲一覧を取得する' })
  @ApiOkResponse({ type: TrackListResponseDto })
  async getTracks(@Query() query: TrackListQueryDto) {
    return await this.tracksService.getTracks({
      category: blankToUndefined(query.category),
      year: query.year,
      format: query.format,
      q: blankToUndefined(query.q),
      person: blankToUndefined(query.person),
      role: blankToUndefined(query.role),
      page: query.page ?? 1,
    });
  }

  /**
   * 曲数を返すエンドポイントです。
   */
  @Get('count')
  @ApiOperation({ summary: '曲数を取得する' })
  @ApiOkResponse({ type: TrackCountResponseDto })
  async getTrackCount() {
    return { total: await this.tracksService.countTracks() };
  }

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

function blankToUndefined(value?: string) {
  const text = value?.trim();
  return text ? text : undefined;
}
