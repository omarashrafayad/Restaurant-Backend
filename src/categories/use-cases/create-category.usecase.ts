import { Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repository/category.repository.js';
import { CreateCategoryDto } from '../dtos/create-category.dto.js';
import { CategoryResponseDto } from '../dtos/category-response.dto.js';
import { BadRequestException } from '../../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { plainToInstance } from 'class-transformer';
import slugify from 'slugify';
import { exactRegex } from '../../common/utils/regex.util.js';

@Injectable()
export class CreateCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) { }

  async execute(dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    const cleanEn = dto.nameEn.trim();
    const exists = await this.categoryRepository.findOne({
      nameEn: exactRegex(cleanEn),
    });
    if (exists) {
      throw new BadRequestException('Category already exists');
    }

    const slug = slugify(cleanEn, { lower: true });
    const created = await this.categoryRepository.create({
      ...dto,
      nameEn: cleanEn,
      nameAr: dto.nameAr?.trim(),
      slug,
    });

    const obj = (created as any).toObject ? (created as any).toObject() : created;
    return plainToInstance(CategoryResponseDto, obj);
  }
}
