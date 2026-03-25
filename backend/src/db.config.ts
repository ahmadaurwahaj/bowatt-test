import { DataSourceOptions } from 'typeorm';

import { PostImage } from './entities/post-image.entity';
import { Post } from './entities/post.entity';
import { Tag } from './entities/tag.entity';

export function getDbConfig(): DataSourceOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [Post, PostImage, Tag],
  };
}
