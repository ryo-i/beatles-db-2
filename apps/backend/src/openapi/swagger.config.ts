import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { TrackCountResponseDto } from '../tracks/dto/track-count-response.dto';
import { TrackDetailResponseDto } from '../tracks/dto/track-detail-response.dto';
import { TrackListResponseDto } from '../tracks/dto/track-list-response.dto';

export function buildSwaggerConfig() {
  return new DocumentBuilder()
    .setTitle('ビートルズDB API')
    .setDescription('曲一覧、曲詳細、作品一覧、集計を返す API')
    .setVersion('1.0')
    .build();
}

export function createOpenApiDocument(app: INestApplication) {
  return SwaggerModule.createDocument(app, buildSwaggerConfig(), {
    extraModels: [
      TrackCountResponseDto,
      TrackDetailResponseDto,
      TrackListResponseDto,
    ],
  });
}
