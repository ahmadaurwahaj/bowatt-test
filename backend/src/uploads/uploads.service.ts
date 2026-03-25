import { Repository } from 'typeorm';
import type { Cache } from 'cache-manager';

import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { InjectRepository } from '@nestjs/typeorm';

import { PostImage } from '../entities/post-image.entity';
import { Post } from '../entities/post.entity';
import { Tag } from '../entities/tag.entity';
import { PostsGateway } from '../posts/posts.gateway';

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,

    @InjectRepository(PostImage)
    private readonly postImageRepository: Repository<PostImage>,

    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,

    private readonly postsGateway: PostsGateway,

    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  async createPost(title: string, tagNames: string[], filenames: string[]) {
    const tags = await Promise.all(
      tagNames.map(async (name) => {
        await this.tagRepository.upsert({ name }, {
          conflictPaths: ['name'],
          skipUpdateIfNoValuesChanged: true,
        });
        return this.tagRepository.findOneByOrFail({ name });
      }),
    );

    const images = filenames.map((filename) =>
      this.postImageRepository.create({ image_filename: filename }),
    );

    const post = this.postRepository.create({ title, tags, images });
    const savedPost = await this.postRepository.save(post);

    const fullPost = await this.postRepository.findOneOrFail({
      where: { id: savedPost.id },
      relations: ['images', 'tags'],
    });

    await this.cacheManager.clear();
    this.postsGateway.broadcastNewPost(fullPost);

    return fullPost;
  }
}
