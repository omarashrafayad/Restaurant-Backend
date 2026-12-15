import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CreateOrderDto } from '../dtos/create-order.dto.js';
import {
  AcceptOrderDto,
  AddOrderReviewDto,
  RejectOrderDto,
  UpdateOrderStatusDto,
} from '../dtos/order-actions.dto.js';

export function CreateOrderSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Place a cash-on-delivery order from the logged-in customer cart',
      description:
        'Delivery address coordinates (lat, lng) must be inside Madinaty or El Shorouk, Egypt; locations outside these bounds return 400.',
    }),
    ApiBody({ type: CreateOrderDto }),
    ApiResponse({ status: 201, description: 'Order created; includes restaurant contact numbers' }),
    ApiResponse({
      status: 400,
      description: 'Restaurant closed or outside working hours / outside delivery zone (Madinaty & El Shorouk only) / missing coordinates / cart empty / below minimum order',
    }),
  );
}

export function FindAllOrdersSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Orders list: customers see their own, delivery see assigned orders, staff see all (filters: status, scope, date, keyword)',
    }),
    ApiResponse({ status: 200, description: 'Paginated orders returned (includes assigned delivery name when on_the_way/delivered)' }),
  );
}

export function FindDeliveryOrdersSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Delivery driver orders list (authenticated by token)',
      description: 'Returns paginated orders assigned to the logged-in delivery user. Supports status, scope (active/history), date, page, limit, and sort filters.',
    }),
    ApiResponse({ status: 200, description: 'Paginated orders assigned to the delivery user' }),
    ApiResponse({ status: 403, description: 'Only users with delivery role can access this endpoint' }),
  );
}

export function FindOrderByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get specific order by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 200, description: 'Order details' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
  );
}

export function AcceptOrderSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Admin/Manager confirms/accepts order and notifies customer',
      description: 'Confirms the order, sets ETA, and automatically sends a "تم تأكيد طلبك" notification (Push + Socket + Inbox) to the customer.',
    }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: AcceptOrderDto }),
    ApiResponse({ status: 200, description: 'Order confirmed and customer notified' }),
  );
}

export function RejectOrderSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Admin/Manager rejects order with a reason' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: RejectOrderDto }),
    ApiResponse({ status: 200, description: 'Order rejected' }),
  );
}

export function UpdateOrderStatusSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Admin/Manager updates order status workflow and notifies customer',
      description:
        'Supports accepted (تم التأكيد), preparing, on_the_way (في الطريق إليك), delivered, and cancelled. Automatically sends a notification (Push + Socket + Inbox) to the customer. When changing status to "on_the_way", deliveryId (role: delivery) is required.',
    }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateOrderStatusDto }),
    ApiResponse({ status: 200, description: 'Order status updated (includes populated delivery info)' }),
    ApiResponse({ status: 400, description: 'Invalid transition or missing/invalid deliveryId for on_the_way' }),
  );
}

export function UpdateOrderPaidSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Mark order as paid' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 200, description: 'Order marked as paid' }),
  );
}

export function UpdateOrderDeliveredSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Mark order as delivered (Admin, Manager, or assigned Delivery driver)',
      description: 'Final step in the order workflow. A delivery user can only mark orders assigned to them as delivered when status is on_the_way.',
    }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 200, description: 'Order marked as delivered' }),
    ApiResponse({ status: 403, description: 'Delivery user is not assigned to this order' }),
  );
}

export function AddOrderReviewSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Customer rates and reviews a delivered order' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: AddOrderReviewDto }),
    ApiResponse({ status: 200, description: 'Order review saved' }),
  );
}

export function DailySalesAnalyticsSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get daily sales and orders analytics report' }),
    ApiQuery({ name: 'date', required: false, type: String, example: '2026-11-16' }),
    ApiResponse({ status: 200, description: 'Daily analytics report returned' }),
  );
}

export function SalesSummaryAnalyticsSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get overall lifetime and today sales summary analytics' }),
    ApiResponse({ status: 200, description: 'Sales summary returned' }),
  );
}
