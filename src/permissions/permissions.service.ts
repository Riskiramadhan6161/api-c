import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(createPermissionDto: CreatePermissionDto) {
    const existing = await this.permissionRepository.findOne({
      where: {
        action: createPermissionDto.action,
        subject: createPermissionDto.subject,
      },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException(
        `Permission "${createPermissionDto.action}" pada "${createPermissionDto.subject}" sudah ada`,
      );
    }

    const permission = this.permissionRepository.create({
      ...createPermissionDto,
      conditions: createPermissionDto.conditions ?? null,
      isActive: createPermissionDto.isActive ?? true,
    });
    return await this.permissionRepository.save(permission);
  }

  async findAll(onlyActive?: boolean, subject?: string) {
    const where: Record<string, any> = {};
    if (onlyActive) {
      where.isActive = true;
    }
    if (subject) {
      where.subject = subject;
    }
    return await this.permissionRepository.find({ where });
  }

  async findOne(id: number) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });
    if (!permission) {
      throw new NotFoundException(`Permission dengan id ${id} tidak ditemukan`);
    }
    return permission;
  }

  async update(id: number, updatePermissionDto: UpdatePermissionDto) {
    const permission = await this.findOne(id);

    const nextAction = updatePermissionDto.action ?? permission.action;
    const nextSubject = updatePermissionDto.subject ?? permission.subject;

    if (nextAction !== permission.action || nextSubject !== permission.subject) {
      const duplicate = await this.permissionRepository.findOne({
        where: { action: nextAction, subject: nextSubject },
      });
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(
          `Permission "${nextAction}" pada "${nextSubject}" sudah dipakai`,
        );
      }
    }

    Object.assign(permission, updatePermissionDto);
    return await this.permissionRepository.save(permission);
  }

  // ON / OFF permission
  async toggleActive(id: number, isActive?: boolean) {
    const permission = await this.findOne(id);
    permission.isActive =
      typeof isActive === 'boolean' ? isActive : !permission.isActive;
    return await this.permissionRepository.save(permission);
  }

  // Soft delete
  async remove(id: number) {
    const permission = await this.findOne(id);
    await this.permissionRepository.softRemove(permission);
    return {
      message: `Permission "${permission.action}:${permission.subject}" berhasil dihapus`,
      id,
    };
  }

  // Kembalikan data yang kena soft delete
  async restore(id: number) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!permission) {
      throw new NotFoundException(`Permission dengan id ${id} tidak ditemukan`);
    }
    await this.permissionRepository.restore(id);
    return await this.findOne(id);
  }
}