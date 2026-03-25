import { Post } from '../entities/post.entity';
import { Tag } from '../entities/tag.entity';
import { UploadsService } from './uploads.service';

describe('UploadsService', () => {
  let service: UploadsService;
  let mockPostRepository: any;
  let mockPostImageRepository: any;
  let mockTagRepository: any;
  let mockPostsGateway: any;
  let mockCacheManager: any;

  const savedPost: Post = {
    id: 'post-uuid',
    title: 'Test',
    created_at: new Date(),
    images: [{ id: 1, image_filename: 'abc.jpg', post: null as any }],
    tags: [{ id: 1, name: 'nature', posts: [] }],
  };

  beforeEach(() => {
    mockPostRepository = {
      create: jest.fn().mockReturnValue({ title: 'Test' }),
      save: jest.fn().mockResolvedValue({ id: 'post-uuid' }),
      findOneOrFail: jest.fn().mockResolvedValue(savedPost),
    };

    mockPostImageRepository = {
      create: jest.fn((dto) => dto),
    };

    mockTagRepository = {
      upsert: jest.fn().mockResolvedValue(undefined),
      findOneByOrFail: jest.fn((where: Partial<Tag>) =>
        Promise.resolve({ id: 1, name: where.name, posts: [] }),
      ),
    };

    mockPostsGateway = {
      broadcastNewPost: jest.fn(),
    };

    mockCacheManager = {
      clear: jest.fn().mockResolvedValue(undefined),
    };

    service = new UploadsService(
      mockPostRepository,
      mockPostImageRepository,
      mockTagRepository,
      mockPostsGateway,
      mockCacheManager,
    );
  });

  it('upserts each tag by name with conflict on name', async () => {
    await service.createPost('Title', ['nature', 'travel'], ['img.jpg']);

    expect(mockTagRepository.upsert).toHaveBeenCalledTimes(2);
    expect(mockTagRepository.upsert).toHaveBeenCalledWith(
      { name: 'nature' },
      { conflictPaths: ['name'], skipUpdateIfNoValuesChanged: true },
    );
  });

  it('creates post images from filenames', async () => {
    await service.createPost('Title', [], ['a.jpg', 'b.png']);

    expect(mockPostImageRepository.create).toHaveBeenCalledWith({ image_filename: 'a.jpg' });
    expect(mockPostImageRepository.create).toHaveBeenCalledWith({ image_filename: 'b.png' });
  });

  it('saves the post and reloads it with relations', async () => {
    await service.createPost('Title', [], ['img.jpg']);

    expect(mockPostRepository.save).toHaveBeenCalled();
    expect(mockPostRepository.findOneOrFail).toHaveBeenCalledWith({
      where: { id: 'post-uuid' },
      relations: ['images', 'tags'],
    });
  });

  it('clears cache after creating a post', async () => {
    await service.createPost('Title', [], ['img.jpg']);

    expect(mockCacheManager.clear).toHaveBeenCalled();
  });

  it('broadcasts the new post via WebSocket', async () => {
    const result = await service.createPost('Title', [], ['img.jpg']);

    expect(mockPostsGateway.broadcastNewPost).toHaveBeenCalledWith(savedPost);
    expect(result).toBe(savedPost);
  });
});
