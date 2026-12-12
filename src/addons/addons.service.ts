import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { AddonRepository } from './repository/addon.repository.js';
import { CreateAddonDto } from './dtos/create-addon.dto.js';
import { UpdateAddonDto } from './dtos/update-addon.dto.js';
import { QueryAddonsDto } from './dtos/query-addons.dto.js';
import { AddonResponseDto } from './dtos/addon-response.dto.js';
import { PaginatedResult } from '../common/data-accsess/base-repository.js';
import { NotFoundException } from '../common/error-handling/custom-excepction/not-found.exception.js';
import { containsRegex } from '../common/utils/regex.util.js';

@Injectable()
export class AddonsService {
  constructor(private readonly addonRepository: AddonRepository) {}

  async create(dto: CreateAddonDto): Promise<AddonResponseDto> {
    const created = await this.addonRepository.create({
      nameEn: dto.nameEn.trim(),
      nameAr: dto.nameAr?.trim() || undefined,
      price: dto.price,
      isAvailable: dto.isAvailable ?? true,
    });
    const obj = (created as any).toObject ? (created as any).toObject() : created;
    return plainToInstance(AddonResponseDto, obj, { excludeExtraneousValues: true });
  }

  async findAll(query: QueryAddonsDto, isStaff = false): Promise<PaginatedResult<AddonResponseDto>> {
    const filter: Record<string, any> = {};

    if (!isStaff || query.available !== undefined) {
      filter.isAvailable = isStaff ? query.available : true;
    }

    if (query.keyword) {
      filter.$or = [
        { nameEn: containsRegex(query.keyword) },
        { nameAr: containsRegex(query.keyword) },
      ];
    }

    const result = await this.addonRepository.findPaginated(filter, {
      page: query.page,
      limit: query.limit ?? 50,
      ignoreLimit: query.ignoreLimit,
      sort: query.sort ?? 'price',
    });

    result.data = result.data.map((a: any) =>
      plainToInstance(AddonResponseDto, a, { excludeExtraneousValues: true }),
    ) as any;
    return result as unknown as PaginatedResult<AddonResponseDto>;
  }

  async findById(id: string): Promise<AddonResponseDto> {
    const addon = await this.addonRepository.findById(id, { lean: true });
    if (!addon) {
      throw new NotFoundException(`No addon found for id: ${id}`);
    }
    return plainToInstance(AddonResponseDto, addon, { excludeExtraneousValues: true });
  }

  async update(id: string, dto: UpdateAddonDto): Promise<AddonResponseDto> {
    const updateData: Record<string, any> = {};
    if (dto.nameEn !== undefined) updateData.nameEn = dto.nameEn.trim();
    if (dto.nameAr !== undefined) updateData.nameAr = dto.nameAr.trim() || undefined;
    if (dto.price !== undefined) updateData.price = dto.price;
    if (dto.isAvailable !== undefined) updateData.isAvailable = dto.isAvailable;

    const updated = await this.addonRepository.findByIdAndUpdate(id, updateData);
    if (!updated) {
      throw new NotFoundException(`No addon found for id: ${id}`);
    }
    const obj = (updated as any).toObject ? (updated as any).toObject() : updated;
    return plainToInstance(AddonResponseDto, obj, { excludeExtraneousValues: true });
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.addonRepository.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundException(`No addon found for id: ${id}`);
    }
  }
}
