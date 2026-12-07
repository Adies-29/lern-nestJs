import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomerAddressesService } from './customer-addresses.service.js';
import { CustomerAddress } from './entities/customer-address.entity.js';
import { Customer } from './entities/customer.entity.js';

describe('CustomerAddressesService', () => {
  let service: CustomerAddressesService;

  const customerAddressRepository = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    merge: vi.fn(),
    delete: vi.fn(),
  };

  const customerRepository = {
    findOneBy: vi.fn(),
  };

  const customerId = '11111111-1111-4111-8111-111111111111';
  const addressId = '22222222-2222-4222-8222-222222222222';

  const sampleDto = {
    recipientName: 'Budi Santoso',
    phone: '081234567890',
    address: 'Jl. Merdeka No. 10',
    city: 'Tegal',
    postalCode: '52111',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerAddressesService,
        {
          provide: getRepositoryToken(CustomerAddress),
          useValue: customerAddressRepository,
        },
        {
          provide: getRepositoryToken(Customer),
          useValue: customerRepository,
        },
      ],
    }).compile();

    service = module.get<CustomerAddressesService>(CustomerAddressesService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('returns all addresses for a customer', async () => {
    const addresses = [{ id: addressId, customerId, ...sampleDto }];
    customerRepository.findOneBy.mockResolvedValue({ id: customerId });
    customerAddressRepository.find.mockResolvedValue(addresses);

    const result = await service.findAll(customerId);

    expect(result).toEqual(addresses);
    expect(customerAddressRepository.find).toHaveBeenCalledWith({
      where: { customerId },
      order: { createdAt: 'DESC' },
    });
  });

  it('throws NotFoundException when customer does not exist', async () => {
    customerRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findAll('missing-customer')).rejects.toThrow(
      new NotFoundException('Customer missing-customer tidak ditemukan'),
    );
  });

  it('returns a specific address for a customer', async () => {
    const address = { id: addressId, customerId, ...sampleDto };
    customerRepository.findOneBy.mockResolvedValue({ id: customerId });
    customerAddressRepository.findOneBy.mockResolvedValue(address);

    const result = await service.findById(customerId, addressId);

    expect(result).toEqual(address);
    expect(customerAddressRepository.findOneBy).toHaveBeenCalledWith({
      id: addressId,
      customerId,
    });
  });

  it('throws NotFoundException when address is not found for customer', async () => {
    customerRepository.findOneBy.mockResolvedValue({ id: customerId });
    customerAddressRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findById(customerId, 'missing-id')).rejects.toThrow(
      new NotFoundException(
        `Alamat missing-id tidak ditemukan untuk customer ${customerId}`,
      ),
    );
  });

  it('creates a new address for a customer', async () => {
    const created = { id: addressId, customerId, ...sampleDto };
    customerRepository.findOneBy.mockResolvedValue({ id: customerId });
    customerAddressRepository.create.mockReturnValue(created);
    customerAddressRepository.save.mockResolvedValue(created);

    const result = await service.create(customerId, sampleDto);

    expect(result).toEqual(created);
    expect(customerAddressRepository.create).toHaveBeenCalledWith({
      customerId,
      ...sampleDto,
    });
    expect(customerAddressRepository.save).toHaveBeenCalledWith(created);
  });

  it('updates an existing address for a customer', async () => {
    const existing = { id: addressId, customerId, ...sampleDto };
    const updateDto = { ...sampleDto, city: 'Semarang' };
    const merged = { id: addressId, customerId, ...updateDto };
    customerRepository.findOneBy.mockResolvedValue({ id: customerId });
    customerAddressRepository.findOneBy.mockResolvedValue(existing);
    customerAddressRepository.merge.mockReturnValue(merged);
    customerAddressRepository.save.mockResolvedValue(merged);

    const result = await service.update(customerId, addressId, updateDto);

    expect(result).toEqual(merged);
    expect(customerAddressRepository.merge).toHaveBeenCalledWith(
      existing,
      updateDto,
    );
    expect(customerAddressRepository.save).toHaveBeenCalledWith(merged);
  });

  it('removes an existing address for a customer', async () => {
    customerRepository.findOneBy.mockResolvedValue({ id: customerId });
    customerAddressRepository.findOneBy.mockResolvedValue({
      id: addressId,
      customerId,
    });
    customerAddressRepository.delete.mockResolvedValue({ affected: 1 });

    const result = await service.remove(customerId, addressId);

    expect(result).toEqual({
      message: `Alamat ${addressId} berhasil dihapus`,
      deletedId: addressId,
    });
    expect(customerAddressRepository.delete).toHaveBeenCalledWith(addressId);
  });
});
