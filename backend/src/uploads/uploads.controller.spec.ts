import { BadRequestException } from '@nestjs/common';

import { UploadsController } from './uploads.controller';

describe('UploadsController', () => {
  let controller: UploadsController;
  let mockUploadsService: any;

  beforeEach(() => {
    mockUploadsService = {
      createPost: jest.fn().mockResolvedValue({ id: 'post-uuid' }),
    };

    controller = new UploadsController(mockUploadsService);
  });

  it('throws BadRequestException when no files are uploaded', async () => {
    await expect(
      controller.upload([], { title: 'Test' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when files is null', async () => {
    await expect(
      controller.upload(null as any, { title: 'Test' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('parses comma-separated tags into an array', async () => {
    const files = [{ filename: 'a.jpg' }] as Express.Multer.File[];

    await controller.upload(files, { title: 'Test', tags: 'nature, travel, food' });

    expect(mockUploadsService.createPost).toHaveBeenCalledWith(
      'Test',
      ['nature', 'travel', 'food'],
      ['a.jpg'],
    );
  });

  it('passes empty tags array when tags field is absent', async () => {
    const files = [{ filename: 'a.jpg' }] as Express.Multer.File[];

    await controller.upload(files, { title: 'Test' });

    expect(mockUploadsService.createPost).toHaveBeenCalledWith(
      'Test',
      [],
      ['a.jpg'],
    );
  });

  it('filters out empty strings from tags', async () => {
    const files = [{ filename: 'a.jpg' }] as Express.Multer.File[];

    await controller.upload(files, { title: 'Test', tags: 'nature,,, travel,' });

    expect(mockUploadsService.createPost).toHaveBeenCalledWith(
      'Test',
      ['nature', 'travel'],
      ['a.jpg'],
    );
  });

  it('collects filenames from all uploaded files', async () => {
    const files = [
      { filename: 'a.jpg' },
      { filename: 'b.png' },
    ] as Express.Multer.File[];

    await controller.upload(files, { title: 'Test' });

    expect(mockUploadsService.createPost).toHaveBeenCalledWith(
      'Test',
      [],
      ['a.jpg', 'b.png'],
    );
  });
});
