import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from '../permissions/entities/permission.entity.js';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';
import { User } from '../users/entities/user.entity.js';
import { CreatePermissionDto, UpdatePermissionDto } from '../permissions/dto/create-permission.dto.js';
import { CreateRoleDto, UpdateRoleDto } from './dto/create-dto.js';
import { Role } from './entities/role.entitys.js';
import { UserRole } from './entities/user-role.entity.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async findAllRoles(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: { rolePermissions: { permission: true } },
      order: { name: 'ASC' },
    });
  }

  async findRoleById(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: { rolePermissions: { permission: true } },
    });

    if (!role) {
      throw new NotFoundException(`Role ${id} tidak ditemukan`);
    }

    return role;
  }

  async createRole(dto: CreateRoleDto): Promise<Role> {
    const existingRole = await this.roleRepository.findOneBy({
      name: dto.name,
    });

    if (existingRole) {
      throw new ConflictException(`Role ${dto.name} sudah ada`);
    }

    return this.roleRepository.save(this.roleRepository.create(dto));
  }

  async updateRole(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.roleRepository.findOneBy({ id });
    if (!role) {
      throw new NotFoundException(`Role ${id} tidak ditemukan`);
    }

    if (dto.name && dto.name !== role.name) {
      const existingRole = await this.roleRepository.findOneBy({
        name: dto.name,
      });
      if (existingRole) {
        throw new ConflictException(`Role ${dto.name} sudah ada`);
      }
    }

    return this.roleRepository.save(this.roleRepository.merge(role, dto));
  }

  async removeRole(id: string): Promise<{ message: string; deletedId: string }> {
    await this.findRoleById(id);
    const assignedUsers = await this.userRoleRepository.count({
      where: { roleId: id },
    });

    if (assignedUsers > 0) {
      throw new ConflictException(
        `Role ${id} masih digunakan oleh ${assignedUsers} user`,
      );
    }

    await this.roleRepository.delete(id);
    return { message: `Role ${id} berhasil dihapus`, deletedId: id };
  }

  async findAllPermissions(): Promise<Permission[]> {
    return this.permissionRepository.find({
      order: { subject: 'ASC', action: 'ASC' },
    });
  }

  async findPermissionById(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOneBy({ id });
    if (!permission) {
      throw new NotFoundException(`Permission ${id} tidak ditemukan`);
    }
    return permission;
  }

  async createPermission(dto: CreatePermissionDto): Promise<Permission> {
    return this.permissionRepository.save(
      this.permissionRepository.create(dto),
    );
  }

  async updatePermission(
    id: string,
    dto: UpdatePermissionDto,
  ): Promise<Permission> {
    const permission = await this.findPermissionById(id);
    return this.permissionRepository.save(
      this.permissionRepository.merge(permission, dto),
    );
  }

  async removePermission(
    id: string,
  ): Promise<{ message: string; deletedId: string }> {
    await this.findPermissionById(id);
    const assignedRoles = await this.rolePermissionRepository.count({
      where: { permissionId: id },
    });

    if (assignedRoles > 0) {
      throw new ConflictException(
        `Permission ${id} masih digunakan oleh ${assignedRoles} role`,
      );
    }

    await this.permissionRepository.delete(id);
    return { message: `Permission ${id} berhasil dihapus`, deletedId: id };
  }

  async assignRoleToUser(
    userId: string,
    roleId: string,
  ): Promise<{ message: string }> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User ${userId} tidak ditemukan`);
    }

    await this.findRoleById(roleId);
    const existingAssignment = await this.userRoleRepository.findOneBy({
      userId,
      roleId,
    });
    if (existingAssignment) {
      throw new ConflictException(`Role ${roleId} sudah diberikan ke user`);
    }

    await this.userRoleRepository.save(
      this.userRoleRepository.create({ userId, roleId }),
    );
    return { message: `Role ${roleId} berhasil diberikan ke user ${userId}` };
  }

  async removeRoleFromUser(
    userId: string,
    roleId: string,
  ): Promise<{ message: string }> {
    const result = await this.userRoleRepository.delete({ userId, roleId });
    if (!result.affected) {
      throw new NotFoundException(
        `Role ${roleId} tidak ditemukan pada user ${userId}`,
      );
    }

    return { message: `Role ${roleId} berhasil dicabut dari user ${userId}` };
  }

  async assignPermissionToRole(
    roleId: string,
    permissionId: string,
  ): Promise<{ message: string }> {
    await this.findRoleById(roleId);
    await this.findPermissionById(permissionId);

    const existingAssignment = await this.rolePermissionRepository.findOneBy({
      roleId,
      permissionId,
    });
    if (existingAssignment) {
      throw new ConflictException(
        `Permission ${permissionId} sudah diberikan ke role ${roleId}`,
      );
    }

    await this.rolePermissionRepository.save(
      this.rolePermissionRepository.create({ roleId, permissionId }),
    );
    return {
      message: `Permission ${permissionId} berhasil diberikan ke role ${roleId}`,
    };
  }

  async removePermissionFromRole(
    roleId: string,
    permissionId: string,
  ): Promise<{ message: string }> {
    const result = await this.rolePermissionRepository.delete({
      roleId,
      permissionId,
    });
    if (!result.affected) {
      throw new NotFoundException(
        `Permission ${permissionId} tidak ditemukan pada role ${roleId}`,
      );
    }

    return {
      message: `Permission ${permissionId} berhasil dicabut dari role ${roleId}`,
    };
  }
}
