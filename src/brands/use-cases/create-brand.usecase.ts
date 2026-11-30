import { Injectable } from '@nestjs/common';
import { BrandRepository } from '../repository/brand.repository.js';
import { CreateBrandDto } from '../dtos/create-brand.dto.js';
import { BrandResponseDto } from '../dtos/brand-response.dto.js';
import { BadRequestException } from '../../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { plainToInstance } from 'class-transformer';
import slugify from 'slugify';
import { exactRegex } from '../../common/utils/regex.util.js';

@Injectable()
export class CreateBrandUseCase {
  constructor(private readonly brandRepository: BrandRepository) {}

  async execute(dto: CreateBrandDto): Promise<BrandResponseDto> {
    const cleanEn = dto.nameEn.trim();
    const exists = await this.brandRepository.findOne({
      nameEn: exactRegex(cleanEn),
    });
    if (exists) {
      throw new BadRequestException('Brand already exists');
    }

    const slug = slugify(cleanEn, { lower: true });
    const created = await this.brandRepository.create({
      ...dto,
      nameEn: cleanEn,
      nameAr: dto.nameAr?.trim(),
      slug,
    });

    const obj = (created as any).toObject ? (created as any).toObject() : created;
    return plainToInstance(BrandResponseDto, obj);
  }
}
