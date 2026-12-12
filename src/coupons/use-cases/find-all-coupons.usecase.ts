import { Injectable } from '@nestjs/common';
import { CouponRepository } from '../repository/coupon.repository.js';
import { CouponResponseDto } from '../dtos/coupon-response.dto.js';
import { PaginationDto } from '../../common/data-accsess/dto/pagination.dto.js';
import { PaginatedResult } from '../../common/data-accsess/base-repository.js';
import { plainToInstance } from 'class-transformer';
import { containsRegex } from '../../common/utils/regex.util.js';

@Injectable()
export class FindAllCouponsUseCase {
  constructor(private readonly couponRepository: CouponRepository) {}

  async execute(query: PaginationDto): Promise<PaginatedResult<CouponResponseDto>> {
    const filterQuery: Record<string, any> = {};

    if (query.keyword) {
      filterQuery.$or = [
        { name: containsRegex(query.keyword) },
        { descriptionEn: containsRegex(query.keyword) },
        { descriptionAr: containsRegex(query.keyword) },
      ];
    }

    const result = await this.couponRepository.findPaginated(filterQuery, {
      page: query.page,
      limit: query.limit,
      ignoreLimit: query.ignoreLimit,
      sort: query.sort,
      fields: query.fields,
      lean: true,
    });

    result.data = result.data.map((c: any) =>
      plainToInstance(CouponResponseDto, c, { excludeExtraneousValues: true }),
    ) as any;
    return result as unknown as PaginatedResult<CouponResponseDto>;
  }
}
