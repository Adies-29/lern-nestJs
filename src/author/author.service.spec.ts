import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Author } from './entities/author.entity.js';
import { AuthorService } from './author.service.js';

describe('AuthorService', () => {
  let service: AuthorService;
  const authorRepository = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    merge: vi.fn(),
    softDelete: vi.fn(),
  };

  const sampleDto = {
    nama_pengarang: 'Andrea Hirata',
    foto: 'andrea.jpg',
    alamat: 'Belitung',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthorService,
        {
          provide: getRepositoryToken(Author),
          useValue: authorRepository,
        },
      ],
    }).compile();

    service = module.get<AuthorService>(AuthorService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns all authors ordered by createdAt DESC', async () => {
    const authors = [{ id: 'author-id', ...sampleDto }];
    authorRepository.find.mockResolvedValue(authors);

    const result = await service.findAll();

    expect(result).toEqual(authors);
    expect(authorRepository.find).toHaveBeenCalledWith({
      order: { createdAt: 'DESC' },
    });
  });

  it('returns an author by id', async () => {
    const author = { id: 'author-id', ...sampleDto };
    authorRepository.findOneBy.mockResolvedValue(author);

    const result = await service.findById('author-id');

    expect(result).toEqual(author);
    expect(authorRepository.findOneBy).toHaveBeenCalledWith({
      id: 'author-id',
    });
  });

  it('throws NotFoundException when author is not found', async () => {
    authorRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toThrow(
      new NotFoundException('Author missing-id tidak ditemukan'),
    );
  });

  it('creates and saves a new author', async () => {
    const created = { id: 'author-id', ...sampleDto };
    authorRepository.create.mockReturnValue(created);
    authorRepository.save.mockResolvedValue(created);

    const result = await service.create(sampleDto);

    expect(result).toEqual(created);
    expect(authorRepository.create).toHaveBeenCalledWith(sampleDto);
    expect(authorRepository.save).toHaveBeenCalledWith(created);
  });

  it('updates an existing author', async () => {
    const existing = { id: 'author-id', ...sampleDto };
    const updateDto = {
      nama_pengarang: 'Tere Liye',
      foto: 'tereliye.jpg',
      alamat: 'Sumatera Selatan',
    };
    const merged = { id: 'author-id', ...updateDto };
    authorRepository.findOneBy.mockResolvedValue(existing);
    authorRepository.merge.mockReturnValue(merged);
    authorRepository.save.mockResolvedValue(merged);

    const result = await service.update('author-id', updateDto);

    expect(result).toEqual(merged);
    expect(authorRepository.merge).toHaveBeenCalledWith(existing, updateDto);
    expect(authorRepository.save).toHaveBeenCalledWith(merged);
  });

  it('soft deletes an existing author', async () => {
    const existing = { id: 'author-id', ...sampleDto };
    authorRepository.findOneBy.mockResolvedValue(existing);
    authorRepository.softDelete.mockResolvedValue({ affected: 1 });

    const result = await service.remove('author-id');

    expect(result).toEqual({
      message: 'Author author-id berhasil dihapus',
      deletedId: 'author-id',
    });
    expect(authorRepository.softDelete).toHaveBeenCalledWith('author-id');
  });
});
