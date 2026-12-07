import { Module } from '@nestjs/common';
import { RolesService } from './roles.service.js';
import { RolesController } from './roles.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from './entities/role.entitys.js';
import { UserRole } from './entities/user-role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UserRolesController } from './user-roles.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Role,
      UserRole,
      Permission,
      RolePermission,
      User,
    ]),
  ],
  providers: [RolesService],
  controllers: [RolesController, UserRolesController],
  exports: [RolesService],
})
export class RolesModule {}
