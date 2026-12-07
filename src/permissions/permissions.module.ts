import { Module } from '@nestjs/common';
import { PermissionsController } from './permissions.controller.js';
import { RolesModule } from '../roles/roles.module.js';
import { RolePermissionsController } from './role-permissions.controller.js';

@Module({
  imports: [RolesModule],
  controllers: [PermissionsController, RolePermissionsController],
})
export class PermissionsModule {}
