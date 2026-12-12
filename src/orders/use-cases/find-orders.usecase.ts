import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { OrderRepository } from '../repository/order.repository.js';
import { SettingsService } from '../../settings/settings.service.js';
import { QueryOrdersDto } from '../dtos/query-orders.dto.js';
import { NotFoundException } from '../../common/error-handling/custom-excepction/not-found.exception.js';
import { PaginatedResult } from '../../common/data-accsess/base-repository.js';
import { containsRegex, escapeRegex } from '../../common/utils/regex.util.js';
import { zonedDayRange } from '../../common/utils/time.util.js';
import { Roles } from '../../common/constants/roles.constant.js';
import { ACTIVE_STATUSES, ORDER_STATUSES, OrderStatus } from '../order-status.js';
import { remainingMinutes } from '../schema/order.schema.js';

export interface Viewer {
  userId: string;
  role: string;
}

const isStaff = (viewer: Viewer) => viewer.role === Roles.ADMIN || viewer.role === Roles.MANAGER;
const DELIVERY_POPULATE = { path: 'delivery', select: '_id name phone' };

@Injectable()
export class FindOrdersUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly settingsService: SettingsService,
  ) {}

  /** Adds live fields the apps need: countdown, cancel permission, server clock. */
  decorate(order: any, allowCustomerCancel: boolean, viewer: Viewer) {
    // Cancel / review actions belong to the customer who placed the order.
    const isOwner = order.user?.toString() === viewer.userId;
    return {
      ...order,
      remainingMinutes: remainingMinutes(order),
      canCancel: isOwner && allowCustomerCancel && order.status === OrderStatus.PENDING,
      canReview: isOwner && order.status === OrderStatus.DELIVERED && !order.review,
      serverTime: new Date(),
    };
  }

  async list(viewer: Viewer, query: QueryOrdersDto) {
    const filter: Record<string, any> = {};
    if (viewer.role === Roles.DELIVERY) {
      filter.delivery = new Types.ObjectId(viewer.userId);
    } else if (!isStaff(viewer)) {
      filter.user = new Types.ObjectId(viewer.userId);
    }

    if (query.status) {
      const statuses = query.status.split(',').map((s) => s.trim()).filter((s) => ORDER_STATUSES.includes(s as OrderStatus));
      if (statuses.length) filter.status = { $in: statuses };
    } else if (query.scope === 'active') {
      filter.status = { $in: ACTIVE_STATUSES };
    } else if (query.scope === 'history') {
      filter.status = { $nin: ACTIVE_STATUSES };
    }

    if (query.date) {
      const { start, end } = zonedDayRange(query.date);
      filter.createdAt = { $gte: start, $lt: end };
    }

    if (query.keyword && isStaff(viewer)) {
      const keyword = query.keyword.trim().replace(/^#/, '');
      filter.$or = [
        ...(/^\d+$/.test(keyword) ? [{ orderNumber: Number(keyword) }] : []),
        { 'customer.phone': { $regex: `^${escapeRegex(keyword)}` } },
        { 'customer.name': containsRegex(keyword) },
      ];
    }

    const result = await this.orderRepository.findPaginated(filter, {
      page: query.page,
      limit: query.limit ?? 20,
      sort: query.sort,
      populate: DELIVERY_POPULATE,
    });

    const { allowCustomerCancelWhilePending } = await this.settingsService.get();
    result.data = result.data.map((o) => this.decorate(o, allowCustomerCancelWhilePending, viewer)) as any;
    return result as PaginatedResult<any>;
  }

  /** Orders assigned to a specific delivery user. */
  async listForDelivery(deliveryUserId: string, query: QueryOrdersDto) {
    return this.list({ userId: deliveryUserId, role: Roles.DELIVERY }, query);
  }

  async findOne(orderId: string, viewer: Viewer) {
    const order = await this.orderRepository.model
      .findById(orderId)
      .populate(DELIVERY_POPULATE)
      .select('-__v')
      .lean();
    const deliveryId = (order?.delivery as any)?._id?.toString() ?? order?.delivery?.toString();
    const canView =
      !!order &&
      (isStaff(viewer) ||
        (viewer.role === Roles.DELIVERY
          ? deliveryId === viewer.userId
          : order.user.toString() === viewer.userId));
    // Non-staff get 404 (not 403) for orders they don't own/deliver: no id probing.
    if (!canView) {
      throw new NotFoundException(`No order found with id: ${orderId}`);
    }

    const [settings, restaurant] = await Promise.all([
      this.settingsService.get(),
      this.settingsService.getContact(),
    ]);
    return {
      status: 'success',
      data: { ...this.decorate(order, settings.allowCustomerCancelWhilePending, viewer), restaurant },
    };
  }

  /** Orders still in progress for the customer's tracking banner. */
  async active(userId: string) {
    const [orders, settings, restaurant] = await Promise.all([
      this.orderRepository.model
        .find({ user: new Types.ObjectId(userId), status: { $in: ACTIVE_STATUSES } })
        .populate(DELIVERY_POPULATE)
        .sort('-createdAt')
        .select('-__v')
        .lean(),
      this.settingsService.get(),
      this.settingsService.getContact(),
    ]);
    return {
      status: 'success',
      results: orders.length,
      restaurant,
      data: orders.map((o) => this.decorate(o, settings.allowCustomerCancelWhilePending, { userId, role: Roles.USER })),
    };
  }
}
