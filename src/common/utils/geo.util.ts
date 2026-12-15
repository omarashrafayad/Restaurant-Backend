export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface AllowedGeoZone {
  key: 'madinaty' | 'shorouk';
  nameEn: string;
  nameAr: string;
  aliases: string[];
  bounds: GeoBounds;
  center: { lat: number; lng: number };
}

/**
 * Geographic delivery coverage bounds in Cairo, Egypt:
 * - Madinaty (مدينتي):    lat 30.065 .. 30.125, lng 31.600 .. 31.690
 * - El Shorouk (الشروق):  lat 30.110 .. 30.185, lng 31.590 .. 31.680
 */
export const ALLOWED_DELIVERY_GEO_ZONES: AllowedGeoZone[] = [
  {
    key: 'madinaty',
    nameEn: 'Madinaty',
    nameAr: 'مدينتي',
    aliases: ['madinaty', 'مدينتي', 'مدينتى'],
    bounds: {
      minLat: 30.065,
      maxLat: 30.125,
      minLng: 31.6,
      maxLng: 31.69,
    },
    center: { lat: 30.095, lng: 31.635 },
  },
  {
    key: 'shorouk',
    nameEn: 'El Shorouk',
    nameAr: 'الشروق',
    aliases: ['shorouk', 'el shorouk', 'el-shorouk', 'al shorouk', 'elshorouk', 'الشروق', 'مدينة الشروق'],
    bounds: {
      minLat: 30.11,
      maxLat: 30.185,
      minLng: 31.59,
      maxLng: 31.68,
    },
    center: { lat: 30.145, lng: 31.635 },
  },
];

export const OUTSIDE_DELIVERY_ZONE_MESSAGE =
  'عذراً، موقعك خارج نطاق التوصيل (التوصيل متاح فقط داخل مدينتي والشروق) - Your location is outside the delivery zone (Madinaty & El Shorouk only)';

export const COORDINATES_REQUIRED_MESSAGE =
  'يرجى تحديد إحداثيات الموقع (lat, lng) للتحقق من نطاق التوصيل (مدينتي والشروق) - Location coordinates (lat, lng) are required';

export function isPointInBounds(lat: number, lng: number, bounds: GeoBounds): boolean {
  return lat >= bounds.minLat && lat <= bounds.maxLat && lng >= bounds.minLng && lng <= bounds.maxLng;
}

/**
 * Returns the matching allowed city (Madinaty or El Shorouk) for the given coordinates,
 * or null if the point is outside both cities.
 */
export function findAllowedGeoZone(lat: number, lng: number): AllowedGeoZone | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const matches = ALLOWED_DELIVERY_GEO_ZONES.filter((z) => isPointInBounds(lat, lng, z.bounds));
  if (matches.length === 0) return null;
  if (matches.length === 1) return matches[0];

  // If the point falls in the narrow overlap band along Cairo-Suez Road, pick the nearest city center.
  return matches.sort((a, b) => {
    const distA = (lat - a.center.lat) ** 2 + (lng - a.center.lng) ** 2;
    const distB = (lat - b.center.lat) ** 2 + (lng - b.center.lng) ** 2;
    return distA - distB;
  })[0];
}

export function isWithinAllowedDeliveryZones(lat: number, lng: number): boolean {
  return findAllowedGeoZone(lat, lng) !== null;
}
