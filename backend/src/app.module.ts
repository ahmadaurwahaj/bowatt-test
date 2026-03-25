import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { getDbConfig } from './db.config';
import { PostsModule } from './posts/posts.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    CacheModule.register({
      isGlobal: true,
      ttl: parseInt(process.env.CACHE_TTL || '60000'),
      max: parseInt(process.env.CACHE_MAX || '100'),
    }),
    TypeOrmModule.forRoot({
      ...getDbConfig(),
      migrations: [__dirname + '/migrations/*.{ts,js}'],
      migrationsRun: true,
    }),
    UploadsModule,
    PostsModule,
  ],
})
export class AppModule {}