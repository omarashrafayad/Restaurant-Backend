import { Injectable } from '@nestjs/common';
import { SubCategoryRepository } from '../repository/subcategory.repository.js';
import { SubCategoryResponseDto } from '../dtos/subcategory-response.dto.js';
import { PaginationDto } from '../../common/data-accsess/dto/pagination.dto.js';
import { PaginatedResult } from '../../common/data-accsess/base-repository.js';
import { plainToInstance } from 'class-transformer';
import { containsRegex } from '../../common/utils/regex.util.js';

@Injectable()
export class FindAllSubCategoriesUseCase {
  constructor(private readonly subCategoryRepository: SubCategoryRepository) {}

  async execute(
    query: PaginationDto,
    categoryId?: string,
  ): Promise<PaginatedResult<SubCategoryResponseDto>> {
    const filterQuery: Record<string, any> = {};

    if (categoryId) {
      filterQuery.category = categoryId;
    }

    if (query.keyword) {
      filterQuery.$or = [
        { nameEn: containsRegex(query.keyword) },
        { nameAr: containsRegex(query.keyword) },
        { name: containsRegex(query.keyword) },
      ];
    }

    const result = await this.subCategoryRepository.findPaginated(filterQuery, {
      page: query.page,
      limit: query.limit,
      ignoreLimit: query.ignoreLimit,
      sort: query.sort,
      fields: query.fields,
      populate: { path: 'category', select: 'nameEn nameAr image' },
      lean: true,
    });

    result.data = result.data.map((s: any) =>
      plainToInstance(SubCategoryResponseDto, s, { excludeExtraneousValues: true }),
    ) as any;
    return result as unknown as PaginatedResult<SubCategoryResponseDto>;
  }
}
