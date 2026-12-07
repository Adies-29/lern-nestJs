import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Publisher } from './entities/publishers.entity.js';
import { PublishersService } from './publishers.service.js';

describe('PublishersService', () => {
  let service: PublishersService;
  const publisherRepository = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    merge: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublishersService,
        {
          provide: getRepositoryToken(Publisher),
          useValue: publisherRepository,
        },
      ],
    }).compile();

    service = module.get<PublishersService>(PublishersService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns all publishers ordered by createdAt DESC', async () => {
    const publishers = [{ id: 'publisher-id', name: 'Gramedia' }];
    publisherRepository.find.mockResolvedValue(publishers);

    const result = await service.findAll();

    expect(result).toEqual(publishers);
    expect(publisherRepository.find).toHaveBeenCalledWith({
      order: { createdAt: 'DESC' },
    });
  });

  it('returns a publisher by id', async () => {
    const publisher = { id: 'publisher-id', name: 'Gramedia' };
    publisherRepository.findOneBy.mockResolvedValue(publisher);

    const result = await service.findById('publisher-id');

    expect(result).toEqual(publisher);
    expect(publisherRepository.findOneBy).toHaveBeenCalledWith({
      id: 'publisher-id',
    });
  });

  it('throws NotFoundException when publisher is not found', async () => {
    publisherRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toThrow(
      new NotFoundException('Publisher missing-id tidak ditemukan'),
    );
  });

  it('creates and saves a new publisher', async () => {
    const dto = { name: 'Gramedia' };
    const created = { id: 'publisher-id', name: 'Gramedia' };
    publisherRepository.create.mockReturnValue(created);
    publisherRepository.save.mockResolvedValue(created);

    const result = await service.create(dto);

    expect(result).toEqual(created);
    expect(publisherRepository.create).toHaveBeenCalledWith(dto);
    expect(publisherRepository.save).toHaveBeenCalledWith(created);
  });

  it('updates an existing publisher', async () => {
    const existing = { id: 'publisher-id', name: 'Gramedia' };
    const dto = { name: 'Erlangga' };
    const merged = { id: 'publisher-id', name: 'Erlangga' };
    publisherRepository.findOneBy.mockResolvedValue(existing);
    publisherRepository.merge.mockReturnValue(merged);
    publisherRepository.save.mockResolvedValue(merged);

    const result = await service.update('publisher-id', dto);

    expect(result).toEqual(merged);
    expect(publisherRepository.merge).toHaveBeenCalledWith(existing, dto);
    expect(publisherRepository.save).toHaveBeenCalledWith(merged);
  });

  it('removes an existing publisher', async () => {
    const existing = { id: 'publisher-id', name: 'Gramedia' };
    publisherRepository.findOneBy.mockResolvedValue(existing);
    publisherRepository.delete.mockResolvedValue({ affected: 1 });

    const result = await service.remove('publisher-id');

    expect(result).toEqual({
      message: 'Publisher publisher-id berhasil dihapus',
      deletedId: 'publisher-id',
    });
    expect(publisherRepository.delete).toHaveBeenCalledWith('publisher-id');
  });
});
