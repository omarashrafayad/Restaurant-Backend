import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EventEmitter2 } from '@nestjs/event-emitter';

export const SETTINGS_STATUS_CHANGED = 'settings.status_changed';
import { ModelNames } from '../common/data-accsess/model-names.enum.js';
import { Settings, SettingsDocument, OpeningHours } from './schema/settings.schema.js';
import {
  OpeningHoursDto,
  ToggleOrdersDto,
  UpdateOpeningHoursDto,
  UpdateSettingsDto,
} from './dtos/update-settings.dto.js';
import { BadRequestException } from '../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { hhmmToMinutes, restaurantTz, zonedParts } from '../common/utils/time.util.js';

const CACHE_TTL_MS = 15_000;

const DAY_NAMES = [
  { en: 'Sunday', ar: 'الأحد' },
  { en: 'Monday', ar: 'الإثنين' },
  { en: 'Tuesday', ar: 'الثلاثاء' },
  { en: 'Wednesday', ar: 'الأربعاء' },
  { en: 'Thursday', ar: 'الخميس' },
  { en: 'Friday', ar: 'الجمعة' },
  { en: 'Saturday', ar: 'السبت' },
];

function normalizeSlots(slots: OpeningHoursDto[]): OpeningHours[] {
  return slots.map((slot) => ({
    day: slot.day,
    open: slot.open ?? '00:00',
    close: slot.close ?? '00:00',
    closed: Boolean(slot.closed),
  }));
}

function decorateSlot(slot: OpeningHours) {
  const names = DAY_NAMES[slot.day] ?? { en: '', ar: '' };
  return {
    day: slot.day,
    dayNameEn: names.en,
    dayNameAr: names.ar,
    open: slot.open,
    close: slot.close,
    closed: Boolean(slot.closed),
  };
}

export interface RestaurantContact {
  nameEn: string;
  nameAr: string;
  phone: string;
  secondaryPhone?: string;
  whatsapp?: string;
}

@Injectable()
export class SettingsService {
  private cache?: { value: Settings; at: number };

  constructor(
    @InjectModel(ModelNames.Settings) private readonly settingsModel: Model<SettingsDocument>,
    private readonly events: EventEmitter2,
  ) {}

  /** Returns the singleton settings document (created with defaults on first use). */
  async get(fresh = false): Promise<Settings> {
    if (!fresh && this.cache && Date.now() - this.cache.at < CACHE_TTL_MS) return this.cache.value;
    const value = await this.settingsModel
      .findOneAndUpdate(
        { key: 'restaurant' },
        { $setOnInsert: { key: 'restaurant' } },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
      )
      .lean<Settings>();
    this.cache = { value: value!, at: Date.now() };
    return value!;
  }

  async update(dto: UpdateSettingsDto): Promise<Settings> {
    const patch: any = { ...dto };
    if (dto.nameEn) {
      patch.nameEn = dto.nameEn.trim();
      patch.name = patch.nameEn;
    }
    if (dto.addressEn) {
      patch.addressEn = dto.addressEn.trim();
      patch.address = patch.addressEn;
    }
    if (dto.descriptionEn) {
      patch.descriptionEn = dto.descriptionEn.trim();
      patch.description = patch.descriptionEn;
    }
    if (dto.pausedMessageEn) {
      patch.pausedMessageEn = dto.pausedMessageEn.trim();
      patch.pausedMessage = patch.pausedMessageEn;
    }
    if ((dto as any).pausedMessage) {
      patch.pausedMessage = (dto as any).pausedMessage.trim();
      patch.pausedMessageAr = patch.pausedMessageAr || patch.pausedMessage;
      patch.pausedMessageEn = patch.pausedMessageEn || patch.pausedMessage;
    }
    if (dto.closedMessageEn !== undefined) {
      patch.closedMessageEn = dto.closedMessageEn.trim() || undefined;
    }
    if (dto.closedMessageAr !== undefined) {
      patch.closedMessageAr = dto.closedMessageAr.trim() || undefined;
    }
    if (dto.openingHours !== undefined) {
      patch.openingHours = normalizeSlots(dto.openingHours);
    }

    const value = await this.settingsModel
      .findOneAndUpdate(
        { key: 'restaurant' },
        { $set: patch },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
      )
      .lean<Settings>();
    this.cache = { value: value!, at: Date.now() };

    if (dto.openingHours !== undefined || dto.acceptingOrders !== undefined) {
      this.events.emit(SETTINGS_STATUS_CHANGED, await this.getStatus(new Date(), true));
    }
    return value!;
  }

  async toggleOrders(dto: ToggleOrdersDto) {
    const value = await this.update(dto as any);
    return value;
  }

  /** Returns the restaurant working hours with Arabic/English weekday labels and live open/closed status. */
  async getOpeningHours(fresh = false) {
    const s = await this.get(fresh);
    const status = await this.getStatus(new Date(), fresh);
    return {
      openingHours: (s.openingHours ?? []).map(decorateSlot),
      closedMessageEn: s.closedMessageEn,
      closedMessageAr: s.closedMessageAr,
      ...status,
    };
  }

  /** Sets weekly or uniform daily working hours and broadcasts live open/closed status. */
  async updateOpeningHours(dto: UpdateOpeningHoursDto) {
    const hasDaily = dto.dailyOpen !== undefined || dto.dailyClose !== undefined;
    const hasList = dto.openingHours !== undefined;
    const hasMsg = dto.closedMessageEn !== undefined || dto.closedMessageAr !== undefined;

    if (!hasDaily && !hasList && !hasMsg) {
      throw new BadRequestException('Please provide openingHours or dailyOpen/dailyClose');
    }
    if (hasDaily && hasList) {
      throw new BadRequestException('Provide either openingHours or dailyOpen/dailyClose, not both');
    }

    const patch: UpdateSettingsDto = {};
    if (hasDaily) {
      const closedSet = new Set(dto.closedDays ?? []);
      patch.openingHours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        open: dto.dailyOpen!,
        close: dto.dailyClose!,
        closed: closedSet.has(day),
      }));
    } else if (hasList) {
      patch.openingHours = dto.openingHours;
    }

    if (dto.closedMessageEn !== undefined) patch.closedMessageEn = dto.closedMessageEn;
    if (dto.closedMessageAr !== undefined) patch.closedMessageAr = dto.closedMessageAr;

    await this.update(patch);
    return this.getOpeningHours(true);
  }

  /** True when `now` falls inside one of the opening-hour slots (supports after-midnight closing). */
  isWithinOpeningHours(hours: OpeningHours[], now: Date = new Date()): boolean {
    if (!hours?.length) return true;
    const { weekday, minuteOfDay } = zonedParts(now);
    const yesterday = (weekday + 6) % 7;

    return hours.some((slot) => {
      if (slot.closed) return false;
      const open = hhmmToMinutes(slot.open);
      const close = hhmmToMinutes(slot.close);
      const overnight = close <= open;
      if (slot.day === weekday) {
        return overnight ? minuteOfDay >= open : minuteOfDay >= open && minuteOfDay < close;
      }
      // Tail of yesterday's after-midnight slot.
      return slot.day === yesterday && overnight && minuteOfDay < close;
    });
  }

  /** Public status shown in the apps (open/closed banner). */
  async getStatus(now: Date = new Date(), fresh = false) {
    const s = await this.get(fresh);
    const tz = restaurantTz();
    const parts = zonedParts(now, tz);
    const currentTime = `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`;
    const todaySlots = (s.openingHours ?? []).filter((slot) => slot.day === parts.weekday);
    const todayOpenSlots = todaySlots.filter((slot) => !slot.closed);
    const withinHours = this.isWithinOpeningHours(s.openingHours, now);
    const isOpen = s.acceptingOrders && withinHours;

    let messageEn: string | undefined;
    let messageAr: string | undefined;
    if (!isOpen) {
      if (!s.acceptingOrders) {
        messageEn = s.pausedMessageEn || s.pausedMessage || 'The restaurant is not accepting orders right now';
        messageAr = s.pausedMessageAr || s.pausedMessage || 'المطعم لا يستقبل طلبات حالياً';
      } else if (s.closedMessageEn || s.closedMessageAr) {
        messageEn = s.closedMessageEn || 'Sorry, orders cannot be placed outside working hours';
        messageAr = s.closedMessageAr || 'عذراً، لا يمكن إتمام الطلب خارج مواعيد العمل';
      } else if (todayOpenSlots.length > 0) {
        const rangeEn = todayOpenSlots.map((h) => `${h.open} - ${h.close}`).join(', ');
        const rangeAr = todayOpenSlots.map((h) => `من ${h.open} إلى ${h.close}`).join(' ، ');
        messageEn = `Sorry, orders cannot be placed outside working hours. Today's working hours: ${rangeEn}`;
        messageAr = `عذراً، لا يمكن إتمام الطلب خارج مواعيد العمل. مواعيد العمل اليوم: ${rangeAr}`;
      } else {
        messageEn = 'Sorry, the restaurant is closed today and not accepting orders outside working hours';
        messageAr = 'عذراً، المطعم مغلق اليوم ولا يستقبل طلبات خارج مواعيد العمل';
      }
    }

    return {
      isOpen,
      acceptingOrders: s.acceptingOrders,
      withinOpeningHours: withinHours,
      timezone: tz,
      currentTime,
      todayHours: todaySlots.map(decorateSlot),
      message: messageAr || messageEn,
      messageEn,
      messageAr,
    };
  }

  /** Throws a customer-friendly error when orders cannot be placed now. */
  async assertCanAcceptOrders(): Promise<void> {
    const status = await this.getStatus(new Date(), true);
    if (!status.isOpen) throw new BadRequestException(status.message || status.messageEn!);
  }

  async getContact(): Promise<RestaurantContact> {
    const s = await this.get();
    return {
      nameEn: s.nameEn || s.name || '',
      nameAr: s.nameAr,
      phone: s.phone,
      secondaryPhone: s.secondaryPhone,
      whatsapp: s.whatsapp,
    };
  }

  /** Everything the customer app needs at start-up. */
  async getPublic() {
    const s = await this.get();
    return {
      name: s.nameEn || s.name,
      nameEn: s.nameEn || s.name,
      nameAr: s.nameAr,
      logo: s.logo,
      description: s.descriptionEn || s.description,
      descriptionEn: s.descriptionEn || s.description,
      descriptionAr: s.descriptionAr,
      phone: s.phone,
      secondaryPhone: s.secondaryPhone,
      whatsapp: s.whatsapp,
      address: s.addressEn || s.address,
      addressEn: s.addressEn || s.address,
      addressAr: s.addressAr,
      currency: s.currency,
      openingHours: (s.openingHours ?? []).map(decorateSlot),
      taxPercentage: s.taxPercentage,
      allowCustomerCancelWhilePending: s.allowCustomerCancelWhilePending,
      ...(await this.getStatus()),
    };
  }
}
