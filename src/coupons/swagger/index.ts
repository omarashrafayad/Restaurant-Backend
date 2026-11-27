import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CreateCouponDto } from '../dtos/create-coupon.dto.js';
import { UpdateCouponDto } from '../dtos/update-coupon.dto.js';
import { CouponResponseDto } from '../dtos/coupon-response.dto.js';
import { ApiPaginatedResponse, ApiItemResponse } from '../../common/swagger/api-response.decorator.js';

export function CreateCouponSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new coupon (Supports Arabic & English descriptions)',
      description: 'Creates a discount coupon with code, expiry, discount %, and bilingual description.',
    }),
    ApiBody({ type: CreateCouponDto }),
    ApiItemResponse(CouponResponseDto, 201, 'Coupon created successfully'),
    ApiResponse({ status: 400, description: 'Coupon already exists / validation error' }),
  );
}

export function FindAllCouponsSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all coupons with pagination' }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'keyword', required: false, type: String }),
    ApiPaginatedResponse(CouponResponseDto, 'Paginated list of coupons returned'),
  );
}

export function FindCouponByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get coupon by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(CouponResponseDto, 200, 'Coupon details returned'),
    ApiResponse({ status: 404, description: 'Coupon not found' }),
  );
}

export function UpdateCouponSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update coupon by id (Supports Arabic & English descriptions)',
      description: 'Update discount code, expiry, discount %, or bilingual description.',
    }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateCouponDto }),
    ApiItemResponse(CouponResponseDto, 200, 'Coupon updated successfully'),
    ApiResponse({ status: 404, description: 'Coupon not found' }),
  );
}

export function DeleteCouponSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete coupon by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'Coupon deleted' }),
    ApiResponse({ status: 404, description: 'Coupon not found' }),
  );
}
