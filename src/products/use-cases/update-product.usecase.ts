import { Injectable } from '@nestjs/common';
import { ProductRepository } from '../repository/product.repository.js';
import { CategoryRepository } from '../../categories/repository/category.repository.js';
import { UpdateProductDto } from '../dtos/update-product.dto.js';
import { ProductResponseDto } from '../dtos/product-response.dto.js';
import { BadRequestException } from '../../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { NotFoundException } from '../../common/error-handling/custom-excepction/not-found.exception.js';
import { plainToInstance } from 'class-transformer';
import slugify from 'slugify';

@Injectable()
export class UpdateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(id: string, dto: UpdateProductDto): Promise<ProductResponseDto> {
    const existing = await this.productRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`No product found for id: ${id}`);
    }

    if (dto.category) {
      const categoryDoc = await this.categoryRepository.findById(dto.category);
      if (!categoryDoc) {
        throw new NotFoundException('No category for this id');
      }
    }

    const price = dto.price !== undefined ? dto.price : (existing as any).price;
    if (
      dto.priceAfterDiscount !== undefined &&
      dto.priceAfterDiscount >= price
    ) {
      throw new BadRequestException('priceAfterDiscount must be lower than price');
    }

    const updateData: any = { ...dto };
    if (dto.nameEn) {
      const cleanEn = dto.nameEn.trim();
      updateData.nameEn = cleanEn;
      updateData.title = cleanEn;
      updateData.name = cleanEn;
      updateData.slug = slugify(cleanEn, { lower: true });
    }

    if (dto.nameAr !== undefined) {
      updateData.nameAr = dto.nameAr?.trim();
      updateData.titleAr = updateData.nameAr;
    }

    if (dto.descriptionEn !== undefined) {
      updateData.descriptionEn = dto.descriptionEn?.trim();
      updateData.description = updateData.descriptionEn;
    }

    if (dto.descriptionAr !== undefined) {
      updateData.descriptionAr = dto.descriptionAr?.trim();
    }

    const updated = await this.productRepository.findByIdAndUpdate(id, updateData, {
      populate: [{ path: 'category', select: 'nameEn nameAr image _id' }],
    });

    const obj = (updated as any).toObject ? (updated as any).toObject() : updated;
    return plainToInstance(ProductResponseDto, obj);
  }
}
