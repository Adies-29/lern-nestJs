import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CategoriesService } from './categories.service.js';
import { Category } from './entities/categories.entity.js';

describe('CategoriesService', () => {
  let service: CategoriesService;
  const categoryRepository = {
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
        CategoriesService,
        {
          provide: getRepositoryToken(Category),
          useValue: categoryRepository,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns all categories ordered by createdAt DESC', async () => {
    const categories = [{ id: 'category-id', name: 'Programming' }];
    categoryRepository.find.mockResolvedValue(categories);

    const result = await service.findAll();

    expect(result).toEqual(categories);
    expect(categoryRepository.find).toHaveBeenCalledWith({
      order: { createdAt: 'DESC' },
    });
  });

  it('returns a category by id', async () => {
    const category = { id: 'category-id', name: 'Programming' };
    categoryRepository.findOneBy.mockResolvedValue(category);

    const result = await service.findById('category-id');

    expect(result).toEqual(category);
    expect(categoryRepository.findOneBy).toHaveBeenCalledWith({
      id: 'category-id',
    });
  });

  it('throws NotFoundException when category is not found', async () => {
    categoryRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toThrow(
      new NotFoundException('Kategori missing-id tidak ditemukan'),
    );
  });

  it('creates and saves a new category', async () => {
    const dto = { name: 'Programming' };
    const created = { id: 'category-id', name: 'Programming' };
    categoryRepository.findOneBy.mockResolvedValue(null);
    categoryRepository.create.mockReturnValue(created);
    categoryRepository.save.mockResolvedValue(created);

    const result = await service.create(dto);

    expect(result).toEqual(created);
    expect(categoryRepository.create).toHaveBeenCalledWith(dto);
    expect(categoryRepository.save).toHaveBeenCalledWith(created);
  });

  it('throws ConflictException when creating a duplicate category name', async () => {
    categoryRepository.findOneBy.mockResolvedValue({
      id: 'existing-id',
      name: 'Programming',
    });

    await expect(service.create({ name: 'Programming' })).rejects.toThrow(
      new ConflictException('Kategori Programming sudah ada'),
    );

    expect(categoryRepository.save).not.toHaveBeenCalled();
  });

  it('updates an existing category', async () => {
    const existing = { id: 'category-id', name: 'Programming' };
    const dto = { name: 'Database' };
    const merged = { id: 'category-id', name: 'Database' };
    categoryRepository.findOneBy
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(null);
    categoryRepository.merge.mockReturnValue(merged);
    categoryRepository.save.mockResolvedValue(merged);

    const result = await service.update('category-id', dto);

    expect(result).toEqual(merged);
    expect(categoryRepository.merge).toHaveBeenCalledWith(existing, dto);
    expect(categoryRepository.save).toHaveBeenCalledWith(merged);
  });

  it('removes an existing category', async () => {
    const existing = { id: 'category-id', name: 'Programming' };
    categoryRepository.findOneBy.mockResolvedValue(existing);
    categoryRepository.delete.mockResolvedValue({ affected: 1 });

    const result = await service.remove('category-id');

    expect(result).toEqual({
      message: 'Kategori category-id berhasil dihapus',
      deletedId: 'category-id',
    });
    expect(categoryRepository.delete).toHaveBeenCalledWith('category-id');
  });
});
