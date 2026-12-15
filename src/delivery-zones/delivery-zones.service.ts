import { Injectable } from '@nestjs/common';
import { CreateDeliveryZoneUseCase } from './use-cases/create-delivery-zone.usecase.js';
import { FindAllDeliveryZonesUseCase } from './use-cases/find-all-delivery-zones.usecase.js';
import { FindDeliveryZoneByIdUseCase } from './use-cases/find-delivery-zone-by-id.usecase.js';
import { UpdateDeliveryZoneUseCase } from './use-cases/update-delivery-zone.usecase.js';
import { DeleteDeliveryZoneUseCase } from './use-cases/delete-delivery-zone.usecase.js';
import { CheckDeliveryFeeUseCase } from './use-cases/check-delivery-fee.usecase.js';
import { CreateDeliveryZoneDto } from './dtos/create-delivery-zone.dto.js';
import { UpdateDeliveryZoneDto } from './dtos/update-delivery-zone.dto.js';
import { PaginationDto } from '../common/data-accsess/dto/pagination.dto.js';
import { DeliveryZoneRepository } from './repository/delivery-zone.repository.js';
import {
  ALLOWED_DELIVERY_GEO_ZONES,
  findAllowedGeoZone,
  OUTSIDE_DELIVERY_ZONE_MESSAGE,
} from '../common/utils/geo.util.js';
import { escapeRegex } from '../common/utils/regex.util.js';
import { BadRequestException } from '../common/error-handling/custom-excepction/bad-request.exceprions.js';

@Injectable()
export class DeliveryZonesService {
  constructor(
    private readonly createZoneUseCase: CreateDeliveryZoneUseCase,
    private readonly findAllZonesUseCase: FindAllDeliveryZonesUseCase,
    private readonly findZoneByIdUseCase: FindDeliveryZoneByIdUseCase,
    private readonly updateZoneUseCase: UpdateDeliveryZoneUseCase,
    private readonly deleteZoneUseCase: DeleteDeliveryZoneUseCase,
    private readonly checkFeeUseCase: CheckDeliveryFeeUseCase,
    private readonly zoneRepository: DeliveryZoneRepository,
  ) {}

  create(dto: CreateDeliveryZoneDto) {
    return this.createZoneUseCase.execute(dto);
  }

  findAll(query: PaginationDto) {
    return this.findAllZonesUseCase.execute(query);
  }

  findById(id: string) {
    return this.findZoneByIdUseCase.execute(id);
  }

  update(id: string, dto: UpdateDeliveryZoneDto) {
    return this.updateZoneUseCase.execute(id, dto);
  }

  delete(id: string) {
    return this.deleteZoneUseCase.execute(id);
  }

  checkDeliveryFee(city: string) {
    return this.checkFeeUseCase.execute(city);
  }

  findOne(filter: Record<string, any>) {
    return this.zoneRepository.findOne(filter);
  }

  findRaw(filter: Record<string, any> = {}, options: any = {}) {
    return this.zoneRepository.find(filter, options);
  }

  async checkLocation(lat: number, lng: number) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      throw new BadRequestException('Invalid latitude or longitude');
    }

    const geoZone = findAllowedGeoZone(lat, lng);
    if (!geoZone) {
      return {
        inDeliveryZone: false,
        message: OUTSIDE_DELIVERY_ZONE_MESSAGE,
        allowedAreas: ALLOWED_DELIVERY_GEO_ZONES.map((z) => ({
          nameEn: z.nameEn,
          nameAr: z.nameAr,
          bounds: z.bounds,
        })),
      };
    }

    const aliasRegexes = geoZone.aliases.map((a) => new RegExp(`^${escapeRegex(a)}$`, 'i'));
    const zoneDoc = await this.zoneRepository.findOne({
      isActive: true,
      $or: [{ nameEn: { $in: aliasRegexes } }, { nameAr: { $in: aliasRegexes } }],
    });

    return {
      inDeliveryZone: true,
      area: {
        key: geoZone.key,
        nameEn: geoZone.nameEn,
        nameAr: geoZone.nameAr,
      },
      zone: zoneDoc
        ? {
            _id: (zoneDoc as any)._id,
            nameEn: zoneDoc.nameEn,
            nameAr: zoneDoc.nameAr,
            deliveryFee: zoneDoc.deliveryFee,
            minOrderAmount: zoneDoc.minOrderAmount,
            estimatedDeliveryMinutes: zoneDoc.estimatedDeliveryMinutes,
          }
        : null,
    };
  }

  async findActive() {
    const zones = await this.zoneRepository.model
      .find({ isActive: true })
      .select('nameEn nameAr deliveryFee minOrderAmount estimatedDeliveryMinutes')
      .sort('nameEn')
      .lean();
    return { status: 'success', results: zones.length, data: zones };
  }
}
