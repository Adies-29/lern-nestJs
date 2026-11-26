import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, EntityManager } from 'typeorm';
import { Book } from '../books/entities/books.entity.js';
import { OrderItem } from './entities/order-item.entity.js';
import { Order } from './entities/order.entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrdersService } from './orders.service.js';

describe('OrdersService', () => {
  let service: OrdersService;
  let manager: {
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };
  let queryRunner: {
    manager: EntityManager;
    connect: ReturnType<typeof vi.fn>;
    startTransaction: ReturnType<typeof vi.fn>;
    commitTransaction: ReturnType<typeof vi.fn>;
    rollbackTransaction: ReturnType<typeof vi.fn>;
    release: ReturnType<typeof vi.fn>;
    isTransactionActive: boolean;
  };

  const checkoutDto: CreateOrderDto = {
    customerId: 'customer-id',
    orderNumber: 'ORDER-001',
    shippingRecipientName: 'Test Customer',
    shippingPhone: '1234567890',
    shippingAddress: '123 Test Street',
    shippingCity: 'Test City',
    shippingPostalCode: '12345',
    items: [{ bookId: 'book-id', quantity: 2 }],
  };

  beforeEach(async () => {
    manager = {
      findOne: vi.fn(),
      create: vi.fn((_entity: unknown, entity: unknown) => entity),
      save: vi.fn(),
    };
    queryRunner = {
      manager: manager as unknown as EntityManager,
      connect: vi.fn(),
      startTransaction: vi.fn(),
      commitTransaction: vi.fn(),
      rollbackTransaction: vi.fn(),
      release: vi.fn(),
      isTransactionActive: true,
    };
    const dataSource = {
      createQueryRunner: vi.fn(() => queryRunner),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('creates order items with price snapshots and decrements stock', async () => {
    const book = {
      id: 'book-id',
      isAvailable: true,
      stock: 5,
      price: '12.50',
    };

    manager.findOne.mockResolvedValueOnce(book);
    manager.save
      .mockResolvedValueOnce(book)
      .mockImplementationOnce(async (_entity: unknown, savedOrder: object) => ({
        ...savedOrder,
        id: 'order-id',
      }))
      .mockResolvedValueOnce([{ id: 'order-item-id' }]);

    const order = await service.checkout(checkoutDto);

    expect(order.id).toBe('order-id');
    expect(order.totalAmount).toBe(25);
    expect(order.items).toEqual([{ id: 'order-item-id' }]);
    expect(manager.create).toHaveBeenCalledWith(
      OrderItem,
      expect.objectContaining({
        bookId: 'book-id',
        quantity: 2,
        price: 12.5,
        subtotal: 25,
      }),
    );
    expect(manager.create).toHaveBeenCalledWith(
      Order,
      expect.objectContaining({
        status: 'pending',
        totalAmount: 25,
      }),
    );
    expect(manager.save).toHaveBeenNthCalledWith(
      1,
      Book,
      expect.objectContaining({ stock: 3 }),
    );
    expect(queryRunner.commitTransaction).toHaveBeenCalledOnce();
    expect(queryRunner.rollbackTransaction).not.toHaveBeenCalled();
    expect(queryRunner.release).toHaveBeenCalledOnce();
  });

  it('rejects checkout when a book has insufficient stock', async () => {
    manager.findOne.mockResolvedValueOnce({
        id: 'book-id',
        isAvailable: true,
        stock: 1,
        price: '12.50',
      });

    await expect(service.checkout(checkoutDto)).rejects.toThrow(BadRequestException);
    expect(manager.save).not.toHaveBeenCalled();
    expect(queryRunner.rollbackTransaction).toHaveBeenCalledOnce();
    expect(queryRunner.release).toHaveBeenCalledOnce();
  });
});
