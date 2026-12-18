import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { TrackDetailResponseDto } from './dto/track-detail-response.dto';
import { TrackListQueryDto } from './dto/track-list-query.dto';
import { TrackCountResponseDto } from './dto/track-count-response.dto';
import {
  TrackListResponseDto,
  TrackReleaseSummaryDto,
} from './dto/track-list-response.dto';
import { TrackReleasesQueryDto } from './dto/track-releases-query.dto';
import { TrackReleasesResponseDto } from './dto/track-releases-response.dto';
import { TrackStatsQueryDto } from './dto/track-stats-query.dto';
import { TrackStatsResponseDto } from './dto/track-stats-response.dto';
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
      catalogCode: blankToUndefined(query.catalogCode),
      artist: blankToUndefined(query.artist),
      original: blankToUndefined(query.original),
      q: blankToUndefined(query.q),
      person: blankToUndefined(query.person),
      role: blankToUndefined(query.role),
      roleGroup: query.roleGroup,
      sort: query.sort,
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
   * 曲一覧のパンくずと title 用に、収録作品名と形式を返すエンドポイントです。
   */
  @Get('release')
  @ApiOperation({ summary: '曲一覧の表示に使う収録作品名と形式を取得する' })
  @ApiQuery({ name: 'catalogCode', type: String, example: 'BE-A-01' })
  @ApiOkResponse({ type: TrackReleaseSummaryDto })
  @ApiBadRequestResponse({
    description: 'カタログ番号がない、または文字列でない',
  })
  @ApiNotFoundResponse({ description: '収録作品が見つからない' })
  async getRelease(@Query('catalogCode') value: unknown) {
    const catalogCode =
      typeof value === 'string' ? blankToUndefined(value) : undefined;
    if (!catalogCode) {
      throw new BadRequestException('catalogCode is required');
    }
    return await this.tracksService.getRelease(catalogCode);
  }

  /**
   * Charts 用に、年×形式・カテゴリ・カバー率・人物の件数を返すエンドポイントです。
   */
  @Get('stats')
  @ApiOperation({ summary: 'Charts 用の集計を取得する' })
  @ApiOkResponse({ type: TrackStatsResponseDto })
  async getStats(@Query() query: TrackStatsQueryDto) {
    return await this.tracksService.getStats({
      category: blankToUndefined(query.category),
    });
  }

  /**
   * 作品一覧用に、リリースを形式ごと・発売日順で返すエンドポイントです。
   */
  @Get('releases')
  @ApiOperation({ summary: '作品一覧を取得する' })
  @ApiOkResponse({ type: TrackReleasesResponseDto })
  async getReleases(@Query() query: TrackReleasesQueryDto) {
    return await this.tracksService.getReleases({
      category: blankToUndefined(query.category),
    });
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
