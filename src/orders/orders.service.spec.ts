import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { Book } from '../books/entities/books.entity.js';
import { OrderStatus } from '../config/enum.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrderItem } from './entities/order-item.entity.js';
import { Order } from './entities/order.entity.js';
import { OrdersService } from './orders.service.js';

describe('OrdersService', () => {
  let service: OrdersService;
  const orderRepository = {
    find: vi.fn(),
    findOne: vi.fn(),
  };
  let manager: {
    findOneBy: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let dataSource: {
    transaction: ReturnType<typeof vi.fn>;
  };

  const orderDto: CreateOrderDto = {
    customerId: 'customer-id',
    orderNumber: 'ORDER-001',
    shippingRecipientName: 'Test Customer',
    shippingPhone: '1234567890',
    shippingAddress: '123 Test Street',
    shippingCity: 'Test City',
    shippingPostalCode: '12345',
    items: [{ bookId: 'book-id', quantity: 2, price: 999 }],
  };

  beforeEach(async () => {
    manager = {
      findOneBy: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn((_entity: unknown, entity: unknown) => entity),
      save: vi.fn(),
      delete: vi.fn(),
    };
    dataSource = {
      transaction: vi.fn(
        async (callback: (em: EntityManager) => Promise<unknown>) =>
          callback(manager as unknown as EntityManager),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: getRepositoryToken(Order), useValue: orderRepository },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('returns all orders with customer and items', async () => {
    const orders = [{ id: 'order-id', orderNumber: 'ORDER-001' }];
    orderRepository.find.mockResolvedValue(orders);

    const result = await service.findAll();

    expect(result).toEqual(orders);
    expect(orderRepository.find).toHaveBeenCalledWith({
      relations: {
        customer: true,
        items: {
          book: true,
        },
      },
      order: { createdAt: 'DESC' },
    });
  });

  it('returns an order by id with relations', async () => {
    const order = { id: 'order-id', orderNumber: 'ORDER-001' };
    orderRepository.findOne.mockResolvedValue(order);

    const result = await service.findById('order-id');

    expect(result).toEqual(order);
    expect(orderRepository.findOne).toHaveBeenCalledWith({
      where: { id: 'order-id' },
      relations: {
        customer: true,
        items: {
          book: true,
        },
      },
    });
  });

  it('throws NotFoundException when order is not found', async () => {
    orderRepository.findOne.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toThrow(
      new NotFoundException('Order missing-id tidak ditemukan'),
    );
  });

  it('creates an order, snapshots book prices, and decrements stock', async () => {
    const book = {
      id: 'book-id',
      isAvailable: true,
      stock: 5,
      price: '12.50',
    };

    manager.findOneBy.mockResolvedValueOnce({ id: 'customer-id' });
    manager.findOne.mockResolvedValueOnce(book);
    manager.save.mockImplementation(
      async (entity: unknown, savedEntity: object | object[]) => {
        if (entity === Order && !Array.isArray(savedEntity)) {
          return { ...savedEntity, id: 'order-id' };
        }
        if (entity === OrderItem && Array.isArray(savedEntity)) {
          return savedEntity.map((item) => ({
            ...item,
            id: 'order-item-id',
          }));
        }
        return savedEntity;
      },
    );

    const order = await service.create(orderDto);

    expect(order.id).toBe('order-id');
    expect(order.totalAmount).toBe(25);
    expect(order.items).toEqual([
      expect.objectContaining({
        id: 'order-item-id',
        orderId: 'order-id',
        bookId: 'book-id',
        quantity: 2,
        price: 12.5,
        subtotal: 25,
      }),
    ]);
    expect(manager.findOneBy).toHaveBeenCalledWith(Customer, {
      id: 'customer-id',
    });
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
        status: OrderStatus.PENDING,
        totalAmount: 0,
      }),
    );
    expect(manager.save).toHaveBeenLastCalledWith(
      Order,
      expect.objectContaining({ totalAmount: 25 }),
    );
    expect(manager.save).toHaveBeenCalledWith(
      Book,
      expect.objectContaining({ stock: 3 }),
    );
    expect(dataSource.transaction).toHaveBeenCalledOnce();
  });

  it('rejects an order when customer does not exist', async () => {
    manager.findOneBy.mockResolvedValueOnce(null);

    await expect(service.create(orderDto)).rejects.toThrow(NotFoundException);
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('rejects an order when a book has insufficient stock', async () => {
    manager.findOneBy.mockResolvedValueOnce({ id: 'customer-id' });
    manager.findOne.mockResolvedValueOnce({
      id: 'book-id',
      isAvailable: true,
      stock: 1,
      price: '12.50',
    });

    await expect(service.create(orderDto)).rejects.toThrow(BadRequestException);
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('rejects an order when a book does not exist', async () => {
    manager.findOneBy.mockResolvedValueOnce({ id: 'customer-id' });
    manager.findOne.mockResolvedValueOnce(null);

    await expect(service.create(orderDto)).rejects.toThrow(NotFoundException);
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('updates an order, replaces order items, and adjusts book stock', async () => {
    const existingOrder = {
      id: 'order-id',
      customerId: 'customer-id',
      orderNumber: 'ORDER-001',
      status: OrderStatus.PENDING,
      totalAmount: 25,
      items: [{ id: 'item-1', orderId: 'order-id', bookId: 'book-id', quantity: 2 }],
    };
    const book = {
      id: 'book-id',
      isAvailable: true,
      stock: 3,
      price: 20,
    };
    const updateDto: CreateOrderDto = {
      customerId: orderDto.customerId,
      orderNumber: orderDto.orderNumber,
      shippingRecipientName: orderDto.shippingRecipientName,
      shippingPhone: orderDto.shippingPhone,
      shippingAddress: orderDto.shippingAddress,
      shippingCity: orderDto.shippingCity,
      shippingPostalCode: orderDto.shippingPostalCode,
      status: OrderStatus.PAID,
      items: [{ bookId: 'book-id', quantity: 4 }],
    };

    manager.findOne
      .mockResolvedValueOnce(existingOrder)
      .mockResolvedValueOnce(book);
    manager.findOneBy.mockResolvedValueOnce({ id: 'customer-id' });
    manager.delete.mockResolvedValueOnce({ affected: 1 });
    manager.save.mockImplementation(
      async (entity: unknown, savedEntity: object | object[]) => {
        if (entity === OrderItem && Array.isArray(savedEntity)) {
          return savedEntity.map((item) => ({
            ...item,
            id: 'order-item-new',
          }));
        }
        return savedEntity;
      },
    );

    const updated = await service.update('order-id', updateDto);

    expect(updated.status).toBe(OrderStatus.PAID);
    expect(updated.totalAmount).toBe(80);
    expect(manager.save).toHaveBeenCalledWith(
      Book,
      expect.objectContaining({ id: 'book-id', stock: 1 }),
    );
    expect(manager.delete).toHaveBeenCalledWith(OrderItem, {
      orderId: 'order-id',
    });
    expect(updated.items).toEqual([
      expect.objectContaining({
        id: 'order-item-new',
        orderId: 'order-id',
        bookId: 'book-id',
        quantity: 4,
        price: 20,
        subtotal: 80,
      }),
    ]);
  });

  it('removes an order and restores book stock in a transaction', async () => {
    const existingOrder = {
      id: 'order-id',
      items: [{ id: 'item-1', orderId: 'order-id', bookId: 'book-id', quantity: 2 }],
    };
    const book = {
      id: 'book-id',
      stock: 3,
    };

    manager.findOne
      .mockResolvedValueOnce(existingOrder)
      .mockResolvedValueOnce(book);
    manager.save.mockResolvedValueOnce({ ...book, stock: 5 });
    manager.delete
      .mockResolvedValueOnce({ affected: 1 })
      .mockResolvedValueOnce({ affected: 1 });

    const result = await service.remove('order-id');

    expect(result).toEqual({
      message: 'Order order-id berhasil dihapus',
      deletedId: 'order-id',
    });
    expect(manager.save).toHaveBeenCalledWith(
      Book,
      expect.objectContaining({ id: 'book-id', stock: 5 }),
    );
    expect(manager.delete).toHaveBeenNthCalledWith(1, OrderItem, {
      orderId: 'order-id',
    });
    expect(manager.delete).toHaveBeenNthCalledWith(2, Order, 'order-id');
  });
});
