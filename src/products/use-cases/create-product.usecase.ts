import { Injectable } from '@nestjs/common';
import { ProductRepository } from '../repository/product.repository.js';
import { CategoryRepository } from '../../categories/repository/category.repository.js';
import { AddonRepository } from '../../addons/repository/addon.repository.js';
import { CreateProductDto } from '../dtos/create-product.dto.js';
import { ProductResponseDto } from '../dtos/product-response.dto.js';
import { BadRequestException } from '../../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { NotFoundException } from '../../common/error-handling/custom-excepction/not-found.exception.js';
import { plainToInstance } from 'class-transformer';
import slugify from 'slugify';

@Injectable()
export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly addonRepository: AddonRepository,
  ) {}

  async execute(dto: CreateProductDto): Promise<ProductResponseDto> {
    // 1) Validate Category exists
    if (!dto.category) {
      throw new BadRequestException('Product must belong to a category');
    }
    const categoryDoc = await this.categoryRepository.findById(dto.category);
    if (!categoryDoc) {
      throw new NotFoundException('No category for this id');
    }

    // 2) Validate Addons exist (if provided)
    let uniqueAddons: string[] | undefined;
    if (dto.addons && dto.addons.length > 0) {
      uniqueAddons = [...new Set(dto.addons)];
      const foundAddons = await this.addonRepository.find({ _id: { $in: uniqueAddons } });
      if (foundAddons.length !== uniqueAddons.length) {
        throw new BadRequestException('One or more addon IDs are invalid');
      }
    }

    // 3) Validate priceAfterDiscount < price
    if (
      dto.priceAfterDiscount !== undefined &&
      dto.priceAfterDiscount >= dto.price
    ) {
      throw new BadRequestException('priceAfterDiscount must be lower than price');
    }

    const cleanEn = dto.nameEn.trim();
    const cleanAr = dto.nameAr?.trim();
    const cleanDescEn = dto.descriptionEn?.trim();
    const cleanDescAr = dto.descriptionAr?.trim();

    const slug = slugify(cleanEn, { lower: true });
    const product = await this.productRepository.create({
      ...dto,
      nameEn: cleanEn,
      nameAr: cleanAr || undefined,
      descriptionEn: cleanDescEn || undefined,
      descriptionAr: cleanDescAr || undefined,
      title: cleanEn,
      name: cleanEn,
      titleAr: cleanAr || undefined,
      description: cleanDescEn || undefined,
      slug,
      ...(uniqueAddons !== undefined && { addons: uniqueAddons }),
    });

    await product.populate([
      { path: 'category', select: 'nameEn nameAr image _id' },
      { path: 'addons', select: '_id nameEn nameAr price isAvailable' },
    ]);
    const obj = (product as any).toObject ? (product as any).toObject() : product;
    return plainToInstance(ProductResponseDto, obj, { excludeExtraneousValues: true });
  }
}
