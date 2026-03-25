import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PostImage } from '../entities/post-image.entity';
import { Post } from '../entities/post.entity';
import { Tag } from '../entities/tag.entity';
import { PostsModule } from '../posts/posts.module';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

@Module({
  imports: [TypeOrmModule.forFeature([Post, PostImage, Tag]), PostsModule],
  controllers: [UploadsController],
  providers: [UploadsService],
})
export class UploadsModule {}
