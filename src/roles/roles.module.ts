import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesController } from './roles.controller.js';
import { RolesService } from './roles.service.js';
import { Role } from './entities/role.entity.js';
import { UserRole } from './entities/user-role.entity.js';
import { RolePermission } from '../permissions/entities/permissions-role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role, UserRole, RolePermission, Permission]),
  ],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}

//ini punya riski ramadhan//