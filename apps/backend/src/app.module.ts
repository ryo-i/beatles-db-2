import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { TracksModule } from './tracks/tracks.module';

@Module({
  imports: [PrismaModule, TracksModule],
  controllers: [AppController],
})
export class AppModule {}
