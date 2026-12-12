import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

export type CouponDocument = HydratedDocument<Coupon>;

export enum CouponDiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

@Schema({ timestamps: true })
export class Coupon {
  _id: Types.ObjectId;

  @Prop({
    required: [true, 'Coupon name required'],
    unique: true,
    trim: true,
  })
  name: string;

  @Prop({ trim: true })
  descriptionEn?: string;

  @Prop({ trim: true })
  descriptionAr?: string;

  @Prop({ required: [true, 'Coupon expire time required'] })
  expire: Date;

  @Prop({
    type: String,
    enum: Object.values(CouponDiscountType),
    default: CouponDiscountType.PERCENTAGE,
  })
  discountType: CouponDiscountType;

  @Prop({ required: [true, 'Coupon discount value required'] })
  discount: number;

  /** Users who have already redeemed this coupon (each user may use a coupon once). */
  @Prop({
    type: [{ type: SchemaTypes.ObjectId, ref: 'User' }],
    default: [],
  })
  usedBy: Types.ObjectId[];

  createdAt?: Date;
  updatedAt?: Date;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);
