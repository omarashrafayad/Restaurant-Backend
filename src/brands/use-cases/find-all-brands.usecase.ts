import { Injectable } from '@nestjs/common';
import { BrandRepository } from '../repository/brand.repository.js';
import { BrandResponseDto } from '../dtos/brand-response.dto.js';
import { PaginationDto } from '../../common/data-accsess/dto/pagination.dto.js';
import { PaginatedResult } from '../../common/data-accsess/base-repository.js';
import { plainToInstance } from 'class-transformer';
import { containsRegex } from '../../common/utils/regex.util.js';

@Injectable()
export class FindAllBrandsUseCase {
  constructor(private readonly brandRepository: BrandRepository) {}

  async execute(query: PaginationDto): Promise<PaginatedResult<BrandResponseDto>> {
    const filterQuery: Record<string, any> = {};

    if (query.keyword) {
      filterQuery.$or = [
        { nameEn: containsRegex(query.keyword) },
        { nameAr: containsRegex(query.keyword) },
        { name: containsRegex(query.keyword) },
      ];
    }

    const result = await this.brandRepository.findPaginated(filterQuery, {
      page: query.page,
      limit: query.limit,
      ignoreLimit: query.ignoreLimit,
      sort: query.sort,
      fields: query.fields,
      lean: true,
    });

    result.data = result.data.map((b: any) =>
      plainToInstance(BrandResponseDto, b, { excludeExtraneousValues: true }),
    ) as any;
    return result as unknown as PaginatedResult<BrandResponseDto>;
  }
}
