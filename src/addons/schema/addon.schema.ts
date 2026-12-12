import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AddonDocument = HydratedDocument<Addon>;

@Schema({ timestamps: true })
export class Addon {
  _id: Types.ObjectId;

  @Prop({
    required: [true, 'Addon English name is required'],
    trim: true,
    minlength: [2, 'Too short addon English name'],
    maxlength: [100, 'Too long addon English name'],
  })
  nameEn: string;

  @Prop({ trim: true, maxlength: [100, 'Too long addon Arabic name'] })
  nameAr?: string;

  @Prop({
    required: [true, 'Addon price is required'],
    min: [0, 'Addon price cannot be negative'],
    max: [100000, 'Too high addon price'],
  })
  price: number;

  @Prop({ default: true, index: true })
  isAvailable: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const AddonSchema = SchemaFactory.createForClass(Addon);

AddonSchema.index({ nameEn: 'text', nameAr: 'text' });
