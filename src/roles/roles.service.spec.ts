import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Permission } from '../permissions/entities/permission.entity.js';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from './entities/role.entitys.js';
import { UserRole } from './entities/user-role.entity.js';
import { RolesService } from './roles.service.js';

describe('RolesService', () => {
  let service: RolesService;

  const roleRepository = {
    find: vi.fn(),
    findOne: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((value: unknown) => value),
    merge: vi.fn((entity: unknown, value: unknown) => ({
      ...(entity as object),
      ...(value as object),
    })),
    save: vi.fn(),
    delete: vi.fn(),
  };
  const permissionRepository = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((value: unknown) => value),
    merge: vi.fn((entity: unknown, value: unknown) => ({
      ...(entity as object),
      ...(value as object),
    })),
    save: vi.fn(),
    delete: vi.fn(),
  };
  const userRepository = { findOneBy: vi.fn() };
  const userRoleRepository = {
    count: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((value: unknown) => value),
    save: vi.fn(),
    delete: vi.fn(),
  };
  const rolePermissionRepository = {
    count: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((value: unknown) => value),
    save: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        { provide: getRepositoryToken(Role), useValue: roleRepository },
        {
          provide: getRepositoryToken(Permission),
          useValue: permissionRepository,
        },
        { provide: getRepositoryToken(User), useValue: userRepository },
        { provide: getRepositoryToken(UserRole), useValue: userRoleRepository },
        {
          provide: getRepositoryToken(RolePermission),
          useValue: rolePermissionRepository,
        },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('creates a role when its name is unused', async () => {
    const role = { id: 'role-id', name: 'admin' };
    roleRepository.findOneBy.mockResolvedValue(null);
    roleRepository.save.mockResolvedValue(role);

    await expect(service.createRole({ name: 'admin' })).resolves.toEqual(role);
    expect(roleRepository.create).toHaveBeenCalledWith({ name: 'admin' });
  });

  it('creates a permission', async () => {
    const permission = {
      id: 'permission-id',
      action: 'read',
      subject: 'books',
    };
    permissionRepository.save.mockResolvedValue(permission);

    await expect(
      service.createPermission({ action: 'read', subject: 'books' }),
    ).resolves.toEqual(permission);
    expect(permissionRepository.create).toHaveBeenCalledWith({
      action: 'read',
      subject: 'books',
    });
  });

  it('rejects duplicate role names', async () => {
    roleRepository.findOneBy.mockResolvedValue({ id: 'existing-id' });

    await expect(service.createRole({ name: 'admin' })).rejects.toThrow(
      ConflictException,
    );
    expect(roleRepository.save).not.toHaveBeenCalled();
  });

  it('blocks deleting a role that is assigned to users', async () => {
    roleRepository.findOne.mockResolvedValue({ id: 'role-id', name: 'admin' });
    userRoleRepository.count.mockResolvedValue(1);

    await expect(service.removeRole('role-id')).rejects.toThrow(
      ConflictException,
    );
    expect(roleRepository.delete).not.toHaveBeenCalled();
  });

  it('assigns a permission to an existing role', async () => {
    roleRepository.findOne.mockResolvedValue({ id: 'role-id' });
    permissionRepository.findOneBy.mockResolvedValue({ id: 'permission-id' });
    rolePermissionRepository.findOneBy.mockResolvedValue(null);
    rolePermissionRepository.save.mockResolvedValue({
      roleId: 'role-id',
      permissionId: 'permission-id',
    });

    await expect(
      service.assignPermissionToRole('role-id', 'permission-id'),
    ).resolves.toEqual({
      message: 'Permission permission-id berhasil diberikan ke role role-id',
    });
    expect(rolePermissionRepository.save).toHaveBeenCalled();
  });

  it('assigns an existing role to a user', async () => {
    userRepository.findOneBy.mockResolvedValue({ id: 'user-id' });
    roleRepository.findOne.mockResolvedValue({ id: 'role-id' });
    userRoleRepository.findOneBy.mockResolvedValue(null);
    userRoleRepository.save.mockResolvedValue({
      userId: 'user-id',
      roleId: 'role-id',
    });

    await expect(
      service.assignRoleToUser('user-id', 'role-id'),
    ).resolves.toEqual({
      message: 'Role role-id berhasil diberikan ke user user-id',
    });
    expect(userRoleRepository.save).toHaveBeenCalled();
  });

  it('blocks deleting a permission assigned to a role', async () => {
    permissionRepository.findOneBy.mockResolvedValue({
      id: 'permission-id',
    });
    rolePermissionRepository.count.mockResolvedValue(1);

    await expect(service.removePermission('permission-id')).rejects.toThrow(
      ConflictException,
    );
    expect(permissionRepository.delete).not.toHaveBeenCalled();
  });

  it('rejects assigning a role to a user that does not exist', async () => {
    userRepository.findOneBy.mockResolvedValue(null);

    await expect(
      service.assignRoleToUser('user-id', 'role-id'),
    ).rejects.toThrow(NotFoundException);
    expect(userRoleRepository.save).not.toHaveBeenCalled();
  });

  it('returns not found when removing a missing role assignment', async () => {
    userRoleRepository.delete.mockResolvedValue({ affected: 0 });

    await expect(
      service.removeRoleFromUser('user-id', 'role-id'),
    ).rejects.toThrow(NotFoundException);
  });
});
