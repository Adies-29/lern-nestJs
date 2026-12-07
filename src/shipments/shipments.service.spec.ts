import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { OrderStatus, ShipmentStatus } from '../config/enum.js';
import { Order } from '../orders/entities/order.entity.js';
import { Shipment } from './entities/shipment.entity.js';
import { ShipmentsService } from './shipments.service.js';

describe('ShipmentsService', () => {
  let service: ShipmentsService;

  const shipmentRepository = {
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
  const shipmentId = '33333333-3333-4333-8333-333333333333';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShipmentsService,
        { provide: getRepositoryToken(Shipment), useValue: shipmentRepository },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<ShipmentsService>(ShipmentsService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('returns all shipments with order relation', async () => {
    const shipments = [{ id: shipmentId, orderId, courier: 'JNE' }];
    shipmentRepository.find.mockResolvedValue(shipments);

    const result = await service.findAll();

    expect(result).toEqual(shipments);
    expect(shipmentRepository.find).toHaveBeenCalledWith({
      relations: { order: true },
    });
  });

  it('returns a shipment by id', async () => {
    const shipment = { id: shipmentId, orderId, courier: 'JNE' };
    shipmentRepository.findOne.mockResolvedValue(shipment);

    const result = await service.findById(shipmentId);

    expect(result).toEqual(shipment);
    expect(shipmentRepository.findOne).toHaveBeenCalledWith({
      where: { id: shipmentId },
      relations: { order: true },
    });
  });

  it('throws NotFoundException when shipment is not found', async () => {
    shipmentRepository.findOne.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toThrow(
      new NotFoundException('Shipment missing-id tidak ditemukan'),
    );
  });

  it('creates a shipped shipment and updates order status to shipped', async () => {
    const order = {
      id: orderId,
      status: OrderStatus.PAID,
    };

    manager.findOneBy
      .mockResolvedValueOnce(order)
      .mockResolvedValueOnce(null);
    manager.save.mockImplementation(
      async (entity: unknown, data: object) =>
        entity === Shipment ? { ...data, id: shipmentId } : data,
    );

    const result = await service.create({
      orderId,
      courier: 'JNE',
      trackingNumber: 'JNE123456',
      status: ShipmentStatus.SHIPPED,
    });

    expect(result.id).toBe(shipmentId);
    expect(result.status).toBe(ShipmentStatus.SHIPPED);
    expect(result.shippedAt).toBeInstanceOf(Date);
    expect(manager.save).toHaveBeenCalledWith(
      Order,
      expect.objectContaining({ id: orderId, status: OrderStatus.SHIPPED }),
    );
  });

  it('throws ConflictException when order already has a shipment', async () => {
    manager.findOneBy
      .mockResolvedValueOnce({ id: orderId, status: OrderStatus.PAID })
      .mockResolvedValueOnce({ id: shipmentId, orderId });

    await expect(
      service.create({ orderId, courier: 'JNE' }),
    ).rejects.toThrow(ConflictException);

    expect(manager.save).not.toHaveBeenCalled();
  });

  it('updates shipment status to delivered and completes the order', async () => {
    const existing = {
      id: shipmentId,
      orderId,
      courier: 'JNE',
      trackingNumber: 'JNE123456',
      status: ShipmentStatus.SHIPPED,
      shippedAt: new Date('2026-11-29T10:00:00.000Z'),
      deliveredAt: null,
    };
    const order = {
      id: orderId,
      status: OrderStatus.SHIPPED,
    };

    manager.findOneBy
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(order);
    manager.save.mockImplementation(async (_entity: unknown, data: object) => data);

    const result = await service.update(shipmentId, {
      orderId,
      courier: 'JNE',
      trackingNumber: 'JNE123456',
      status: ShipmentStatus.DELIVERED,
    });

    expect(result.status).toBe(ShipmentStatus.DELIVERED);
    expect(result.deliveredAt).toBeInstanceOf(Date);
    expect(manager.save).toHaveBeenCalledWith(
      Order,
      expect.objectContaining({ id: orderId, status: OrderStatus.COMPLETED }),
    );
  });

  it('removes an existing shipment', async () => {
    shipmentRepository.findOne.mockResolvedValue({ id: shipmentId });
    shipmentRepository.delete.mockResolvedValue({ affected: 1 });

    const result = await service.remove(shipmentId);

    expect(result).toEqual({
      message: `Shipment ${shipmentId} berhasil dihapus`,
      deletedId: shipmentId,
    });
    expect(shipmentRepository.delete).toHaveBeenCalledWith(shipmentId);
  });
});
