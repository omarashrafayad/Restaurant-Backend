import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BrandDocument = HydratedDocument<Brand>;

@Schema({ timestamps: true })
export class Brand {
  _id: Types.ObjectId;

  @Prop({
    required: [true, 'Brand English name required'],
    unique: true,
    minlength: [2, 'Too short brand English name'],
    maxlength: [64, 'Too long brand English name'],
    trim: true,
  })
  nameEn: string;

  @Prop({ trim: true, maxlength: [64, 'Too long brand Arabic name'] })
  nameAr?: string;

  @Prop({ lowercase: true })
  slug?: string;

  @Prop()
  image?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const BrandSchema = SchemaFactory.createForClass(Brand);

BrandSchema.index({ nameEn: 'text', nameAr: 'text' });
