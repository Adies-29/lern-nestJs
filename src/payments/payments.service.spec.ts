import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { OrderStatus, PaymentStatus } from '../config/enum.js';
import { Order } from '../orders/entities/order.entity.js';
import { Payment } from './entities/payment.entity.js';
import { PaymentsService } from './payments.service.js';

describe('PaymentsService', () => {
  let service: PaymentsService;

  const paymentRepository = {
    find: vi.fn(),
    findOne: vi.fn(),
    delete: vi.fn(),
  };

  const manager = {
    findOneBy: vi.fn(),
    create: vi.fn((_entity: unknown, data: unknown) => data),
    merge: vi.fn((_entity: unknown, target: object, source: object) => ({
      ...target,
      ...source,
    })),
    save: vi.fn(),
  };

  const dataSource = {
    transaction: vi.fn(
      async (callback: (em: EntityManager) => Promise<unknown>) =>
        callback(manager as unknown as EntityManager),
    ),
  };

  const orderId = '11111111-1111-4111-8111-111111111111';
  const paymentId = '22222222-2222-4222-8222-222222222222';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: getRepositoryToken(Payment), useValue: paymentRepository },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('returns all payments with order relation', async () => {
    const payments = [{ id: paymentId, orderId, paymentMethod: 'transfer' }];
    paymentRepository.find.mockResolvedValue(payments);

    const result = await service.findAll();

    expect(result).toEqual(payments);
    expect(paymentRepository.find).toHaveBeenCalledWith({
      relations: { order: true },
      order: { createdAt: 'DESC' },
    });
  });

  it('returns a payment by id', async () => {
    const payment = { id: paymentId, orderId, paymentMethod: 'transfer' };
    paymentRepository.findOne.mockResolvedValue(payment);

    const result = await service.findById(paymentId);

    expect(result).toEqual(payment);
    expect(paymentRepository.findOne).toHaveBeenCalledWith({
      where: { id: paymentId },
      relations: { order: true },
    });
  });

  it('throws NotFoundException when payment is not found', async () => {
    paymentRepository.findOne.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toThrow(
      new NotFoundException('Payment missing-id tidak ditemukan'),
    );
  });

  it('creates a paid payment, defaults amount from order, and updates order status', async () => {
    const order = {
      id: orderId,
      totalAmount: 150000,
      status: OrderStatus.PENDING,
    };

    manager.findOneBy
      .mockResolvedValueOnce(order)
      .mockResolvedValueOnce(null);
    manager.save.mockImplementation(
      async (entity: unknown, data: object) =>
        entity === Payment ? { ...data, id: paymentId } : data,
    );

    const result = await service.create({
      orderId,
      paymentMethod: 'bank_transfer',
      status: PaymentStatus.PAID,
    });

    expect(result.id).toBe(paymentId);
    expect(result.amount).toBe(150000);
    expect(result.status).toBe(PaymentStatus.PAID);
    expect(result.paidAt).toBeInstanceOf(Date);
    expect(manager.save).toHaveBeenCalledWith(
      Order,
      expect.objectContaining({ id: orderId, status: OrderStatus.PAID }),
    );
  });

  it('throws ConflictException when order already has a payment', async () => {
    manager.findOneBy
      .mockResolvedValueOnce({ id: orderId, totalAmount: 150000 })
      .mockResolvedValueOnce({ id: paymentId, orderId });

    await expect(
      service.create({ orderId, paymentMethod: 'qris' }),
    ).rejects.toThrow(ConflictException);

    expect(manager.save).not.toHaveBeenCalled();
  });

  it('updates payment status to paid and syncs order status', async () => {
    const existing = {
      id: paymentId,
      orderId,
      paymentMethod: 'qris',
      amount: 150000,
      status: PaymentStatus.PENDING,
      paidAt: null,
    };
    const order = {
      id: orderId,
      totalAmount: 150000,
      status: OrderStatus.PENDING,
    };

    manager.findOneBy
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(order);
    manager.save.mockImplementation(async (_entity: unknown, data: object) => data);

    const result = await service.update(paymentId, {
      orderId,
      paymentMethod: 'qris',
      status: PaymentStatus.PAID,
    });

    expect(result.status).toBe(PaymentStatus.PAID);
    expect(result.paidAt).toBeInstanceOf(Date);
    expect(manager.save).toHaveBeenCalledWith(
      Order,
      expect.objectContaining({ id: orderId, status: OrderStatus.PAID }),
    );
  });

  it('removes an existing payment', async () => {
    paymentRepository.findOne.mockResolvedValue({ id: paymentId });
    paymentRepository.delete.mockResolvedValue({ affected: 1 });

    const result = await service.remove(paymentId);

    expect(result).toEqual({
      message: `Payment ${paymentId} berhasil dihapus`,
      deletedId: paymentId,
    });
    expect(paymentRepository.delete).toHaveBeenCalledWith(paymentId);
  });
});
