import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Post } from '../entities/post.entity';
import { PostsController } from './posts.controller';
import { PostsGateway } from './posts.gateway';
import { PostsService } from './posts.service';

@Module({
  imports: [TypeOrmModule.forFeature([Post])],
  controllers: [PostsController],
  providers: [PostsService, PostsGateway],
  exports: [PostsGateway],
})
export class PostsModule {}
