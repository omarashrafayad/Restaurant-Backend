import { Injectable } from '@nestjs/common';
import { CouponRepository } from '../repository/coupon.repository.js';
import { CreateCouponDto } from '../dtos/create-coupon.dto.js';
import { CouponResponseDto } from '../dtos/coupon-response.dto.js';
import { CouponDiscountType } from '../schema/coupon.schema.js';
import { BadRequestException } from '../../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class CreateCouponUseCase {
  constructor(private readonly couponRepository: CouponRepository) {}

  async execute(dto: CreateCouponDto): Promise<CouponResponseDto> {
    const code = dto.name.toUpperCase().trim();
    const existing = await this.couponRepository.findOne({ name: code });
    if (existing) {
      throw new BadRequestException('Coupon with this name already exists');
    }

    const discountType = dto.discountType ?? CouponDiscountType.PERCENTAGE;
    if (discountType === CouponDiscountType.PERCENTAGE && dto.discount > 100) {
      throw new BadRequestException('Percentage discount must be between 1 and 100');
    }

    const created = await this.couponRepository.create({
      name: code,
      descriptionEn: dto.descriptionEn?.trim(),
      descriptionAr: dto.descriptionAr?.trim(),
      expire: new Date(dto.expire),
      discountType,
      discount: dto.discount,
    });

    const obj = (created as any).toObject ? (created as any).toObject() : created;
    return plainToInstance(CouponResponseDto, obj, { excludeExtraneousValues: true });
  }
}
