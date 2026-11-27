import { Injectable } from '@nestjs/common';
import { DeliveryZoneRepository } from '../repository/delivery-zone.repository.js';
import { BadRequestException } from '../../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { exactRegex } from '../../common/utils/regex.util.js';

@Injectable()
export class CheckDeliveryFeeUseCase {
  constructor(private readonly zoneRepository: DeliveryZoneRepository) {}

  async execute(cityName: string) {
    if (!cityName || !cityName.trim()) {
      throw new BadRequestException('City name is required');
    }

    const trimmed = cityName.trim();
    const zone = await this.zoneRepository.findOne({
      isActive: true,
      $or: [
        { nameEn: exactRegex(trimmed) },
        { name: exactRegex(trimmed) } as any,
        { nameAr: exactRegex(trimmed) },
      ],
    });

    if (!zone) {
      const activeZones = await this.zoneRepository.find(
        { isActive: true },
        { fields: 'nameEn nameAr deliveryFee' },
      );
      const allowedCities = activeZones.map(
        (z: any) => `${z.nameEn || z.name} (${z.nameAr || ''}) - ${z.deliveryFee} EGP`,
      );

      return {
        available: false,
        message: `Delivery is currently not available for "${cityName}".`,
        allowedZones: activeZones,
        allowedCitiesText: allowedCities.join(', '),
      };
    }

    return {
      available: true,
      data: {
        zoneId: (zone as any)._id,
        nameEn: zone.nameEn || (zone as any).name,
        nameAr: zone.nameAr,
        deliveryFee: zone.deliveryFee,
        estimatedDeliveryMinutes: zone.estimatedDeliveryMinutes,
        minOrderAmount: zone.minOrderAmount,
      },
    };
  }
}
