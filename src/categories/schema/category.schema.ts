import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
  _id: Types.ObjectId;

  @Prop({
    required: [true, 'Category English name required'],
    unique: true,
    minlength: [2, 'Too short category English name'],
    maxlength: [64, 'Too long category English name'],
    trim: true,
  })
  nameEn: string;

  @Prop({ trim: true, maxlength: [64, 'Too long category Arabic name'] })
  nameAr?: string;

  @Prop({ lowercase: true })
  slug?: string;

  @Prop()
  image?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index({ nameEn: 'text', nameAr: 'text' });
