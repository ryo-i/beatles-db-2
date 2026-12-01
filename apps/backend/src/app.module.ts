import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { PersonsModule } from './persons/persons.module';
import { PrismaModule } from './prisma/prisma.module';
import { TracksModule } from './tracks/tracks.module';

@Module({
  imports: [PrismaModule, PersonsModule, TracksModule],
  controllers: [AppController],
})
export class AppModule {}
