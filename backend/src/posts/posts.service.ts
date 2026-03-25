import { Repository } from 'typeorm';
import type { Cache } from 'cache-manager';

import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { InjectRepository } from '@nestjs/typeorm';

import { Post } from '../entities/post.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,

    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  private buildCacheKey(limit: number, cursor?: string, tags?: string[]): string {
    const parts = [`posts:limit=${limit}`];
    if (cursor) parts.push(`cursor=${cursor}`);
    if (tags?.length) parts.push(`tags=${[...tags].sort().join(',')}`);
    return parts.join(':');
  }

  async getPosts(limit: number, cursor?: string, tags?: string[]) {
    const cacheKey = this.buildCacheKey(limit, cursor, tags);
    
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached

    const qb = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.images', 'image')
      .leftJoinAndSelect('post.tags', 'tag')
      .orderBy('post.created_at', 'DESC')
      .take(limit);

    if (cursor) {
      qb.where('post.created_at < :cursor', { cursor: new Date(cursor) });
    }

    if (tags?.length) {
      qb.innerJoin('post.tags', 'filterTag', 'LOWER(filterTag.name) IN (:...tagNames)', {
        tagNames: tags.map((t) => t.toLowerCase()),
      });
    }

    const posts = await qb.getMany();

    const nextCursor =
      posts.length === limit
        ? posts[posts.length - 1].created_at.toISOString()
        : null;

    const result = { data: posts, nextCursor };
    await this.cacheManager.set(cacheKey, result);
    return result;
  }
}
