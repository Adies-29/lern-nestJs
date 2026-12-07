import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomersService } from './customers.service.js';
import { Customer } from './entities/customer.entity.js';

describe('CustomersService', () => {
  let service: CustomersService;
  const customerRepository = {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    merge: vi.fn(),
    softDelete: vi.fn(),
  };

  const sampleDto = {
    nama: 'Budi Santoso',
    email: 'budi@example.com',
    phone: '081234567890',
    password: 'password123',
    alamat: 'Tegal',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        {
          provide: getRepositoryToken(Customer),
          useValue: customerRepository,
        },
      ],
    }).compile();

    service = module.get<CustomersService>(CustomersService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('returns all customers with addresses ordered by createdAt DESC', async () => {
    const customers = [{ id: 'customer-id', ...sampleDto, addresses: [] }];
    customerRepository.find.mockResolvedValue(customers);

    const result = await service.findAll();

    expect(result).toEqual(customers);
    expect(customerRepository.find).toHaveBeenCalledWith({
      relations: { addresses: true },
      order: { createdAt: 'DESC' },
    });
  });

  it('returns a customer by id with addresses', async () => {
    const customer = { id: 'customer-id', ...sampleDto, addresses: [] };
    customerRepository.findOne.mockResolvedValue(customer);

    const result = await service.findById('customer-id');

    expect(result).toEqual(customer);
    expect(customerRepository.findOne).toHaveBeenCalledWith({
      where: { id: 'customer-id' },
      relations: { addresses: true },
    });
  });

  it('throws NotFoundException when customer is not found', async () => {
    customerRepository.findOne.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toThrow(
      new NotFoundException('Customer missing-id tidak ditemukan'),
    );
  });

  it('creates and saves a new customer', async () => {
    const created = { id: 'customer-id', ...sampleDto };
    customerRepository.create.mockReturnValue(created);
    customerRepository.save.mockResolvedValue(created);

    const result = await service.create(sampleDto);

    expect(result).toEqual(created);
    expect(customerRepository.create).toHaveBeenCalledWith(sampleDto);
    expect(customerRepository.save).toHaveBeenCalledWith(created);
  });

  it('updates an existing customer', async () => {
    const existing = { id: 'customer-id', ...sampleDto };
    const updateDto = { ...sampleDto, nama: 'Budi Wijaya' };
    const merged = { id: 'customer-id', ...updateDto };
    customerRepository.findOne.mockResolvedValue(existing);
    customerRepository.merge.mockReturnValue(merged);
    customerRepository.save.mockResolvedValue(merged);

    const result = await service.update('customer-id', updateDto);

    expect(result).toEqual(merged);
    expect(customerRepository.merge).toHaveBeenCalledWith(existing, updateDto);
    expect(customerRepository.save).toHaveBeenCalledWith(merged);
  });

  it('soft deletes an existing customer', async () => {
    customerRepository.findOne.mockResolvedValue({ id: 'customer-id' });
    customerRepository.softDelete.mockResolvedValue({ affected: 1 });

    const result = await service.remove('customer-id');

    expect(result).toEqual({
      message: 'Customer customer-id berhasil dihapus',
      deletedId: 'customer-id',
    });
    expect(customerRepository.softDelete).toHaveBeenCalledWith('customer-id');
  });
});
