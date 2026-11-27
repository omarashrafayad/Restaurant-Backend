import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

export type SubCategoryDocument = HydratedDocument<SubCategory>;

@Schema({ timestamps: true })
export class SubCategory {
  _id: Types.ObjectId;

  @Prop({
    required: [true, 'SubCategory English name is required'],
    trim: true,
    unique: true,
    minlength: [2, 'Too short SubCategory English name'],
    maxlength: [64, 'Too long SubCategory English name'],
  })
  nameEn: string;

  @Prop({ trim: true, maxlength: [64, 'Too long SubCategory Arabic name'] })
  nameAr?: string;

  @Prop({ lowercase: true })
  slug?: string;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'Category',
    required: [true, 'SubCategory must belong to a parent category'],
  })
  category: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);

SubCategorySchema.index({ nameEn: 'text', nameAr: 'text' });
