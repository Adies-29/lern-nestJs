import {
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { RolesService } from '../roles/roles.service.js';

@Controller('roles/:roleId/permissions')
export class RolePermissionsController {
  constructor(private readonly rolesService: RolesService) {}

  @Post(':permissionId')
  assign(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Param('permissionId', ParseUUIDPipe) permissionId: string,
  ) {
    return this.rolesService.assignPermissionToRole(roleId, permissionId);
  }

  @Delete(':permissionId')
  remove(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Param('permissionId', ParseUUIDPipe) permissionId: string,
  ) {
    return this.rolesService.removePermissionFromRole(roleId, permissionId);
  }
}
