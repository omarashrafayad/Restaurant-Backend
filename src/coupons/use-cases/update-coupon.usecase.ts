import { Injectable } from '@nestjs/common';
import { CouponRepository } from '../repository/coupon.repository.js';
import { UpdateCouponDto } from '../dtos/update-coupon.dto.js';
import { CouponResponseDto } from '../dtos/coupon-response.dto.js';
import { CouponDiscountType } from '../schema/coupon.schema.js';
import { NotFoundException } from '../../common/error-handling/custom-excepction/not-found.exception.js';
import { BadRequestException } from '../../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class UpdateCouponUseCase {
  constructor(private readonly couponRepository: CouponRepository) {}

  async execute(id: string, dto: UpdateCouponDto): Promise<CouponResponseDto> {
    const existing = await this.couponRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`No coupon found for id: ${id}`);
    }

    const effectiveType = dto.discountType ?? (existing as any).discountType ?? CouponDiscountType.PERCENTAGE;
    const effectiveDiscount = dto.discount ?? (existing as any).discount;
    if (effectiveType === CouponDiscountType.PERCENTAGE && effectiveDiscount > 100) {
      throw new BadRequestException('Percentage discount must be between 1 and 100');
    }

    const updateData: any = { ...dto };
    if (dto.name) {
      updateData.name = dto.name.toUpperCase().trim();
    }
    if (dto.expire) {
      updateData.expire = new Date(dto.expire);
    }
    if (dto.descriptionEn !== undefined) {
      updateData.descriptionEn = dto.descriptionEn.trim();
    }
    if (dto.descriptionAr !== undefined) {
      updateData.descriptionAr = dto.descriptionAr.trim();
    }

    const updated = await this.couponRepository.findByIdAndUpdate(id, updateData);
    if (!updated) {
      throw new NotFoundException(`No coupon found for id: ${id}`);
    }

    const obj = (updated as any).toObject ? (updated as any).toObject() : updated;
    return plainToInstance(CouponResponseDto, obj, { excludeExtraneousValues: true });
  }
}
