import { Controller, Get, Query } from '@nestjs/common';

import { GetPostsQueryDto } from './dto/get-posts-query.dto';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  async getPosts(@Query() query: GetPostsQueryDto) {
    return this.postsService.getPosts(query.limit, query.cursor, query.tags);
  }
}
