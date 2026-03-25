import { Post } from '../entities/post.entity';
import { PostsService } from './posts.service';

describe('PostsService', () => {
  let service: PostsService;
  let mockPostRepository: any;
  let mockCacheManager: any;
  let mockQueryBuilder: any;

  const makePost = (overrides: Partial<Post> = {}): Post => ({
    id: 'uuid-1',
    title: 'Test Post',
    created_at: new Date('2025-06-15T10:00:00Z'),
    images: [],
    tags: [],
    ...overrides,
  });

  beforeEach(() => {
    mockQueryBuilder = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      innerJoin: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    };

    mockPostRepository = {
      createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    };

    mockCacheManager = {
      get: jest.fn().mockResolvedValue(undefined),
      set: jest.fn().mockResolvedValue(undefined),
    };

    service = new PostsService(mockPostRepository, mockCacheManager);
  });

  it('returns cached result without querying DB', async () => {
    const cached = { data: [makePost()], nextCursor: null };
    mockCacheManager.get.mockResolvedValue(cached);

    const result = await service.getPosts(10);

    expect(result).toBe(cached);
    expect(mockPostRepository.createQueryBuilder).not.toHaveBeenCalled();
  });

  it('queries DB and caches result on cache miss', async () => {
    const post = makePost();
    mockQueryBuilder.getMany.mockResolvedValue([post]);

    await service.getPosts(10);

    expect(mockPostRepository.createQueryBuilder).toHaveBeenCalledWith('post');
    expect(mockCacheManager.set).toHaveBeenCalledWith(
      expect.any(String),
      { data: [post], nextCursor: null },
    );
  });

  it('returns nextCursor when a full page is returned', async () => {
    const posts = Array.from({ length: 3 }, (_, i) =>
      makePost({ id: `uuid-${i}`, created_at: new Date(`2025-06-${15 - i}T10:00:00Z`) }),
    );
    mockQueryBuilder.getMany.mockResolvedValue(posts);

    const result = await service.getPosts(3);

    expect(result.nextCursor).toBe(posts[2].created_at.toISOString());
  });

  it('returns null nextCursor when a partial page is returned', async () => {
    mockQueryBuilder.getMany.mockResolvedValue([makePost()]);

    const result = await service.getPosts(10);

    expect(result.nextCursor).toBeNull();
  });

  it('applies cursor as a WHERE clause', async () => {
    const cursor = '2025-06-10T00:00:00Z';
    mockQueryBuilder.getMany.mockResolvedValue([]);

    await service.getPosts(10, cursor);

    expect(mockQueryBuilder.where).toHaveBeenCalledWith(
      'post.created_at < :cursor',
      { cursor: new Date(cursor) },
    );
  });

  it('applies tag filter as an inner join with lowercased names', async () => {
    mockQueryBuilder.getMany.mockResolvedValue([]);

    await service.getPosts(10, undefined, ['Nature', 'Travel']);

    expect(mockQueryBuilder.innerJoin).toHaveBeenCalledWith(
      'post.tags',
      'filterTag',
      'LOWER(filterTag.name) IN (:...tagNames)',
      { tagNames: ['nature', 'travel'] },
    );
  });

  it('produces a deterministic cache key regardless of tag order', async () => {
    mockQueryBuilder.getMany.mockResolvedValue([]);

    await service.getPosts(10, undefined, ['b', 'a']);
    const key1 = mockCacheManager.set.mock.calls[0][0];

    mockCacheManager.set.mockClear();

    await service.getPosts(10, undefined, ['a', 'b']);
    const key2 = mockCacheManager.set.mock.calls[0][0];

    expect(key1).toBe(key2);
  });
});
