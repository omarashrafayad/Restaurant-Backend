import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Addon, AddonDocument } from '../schema/addon.schema.js';
import { BaseRepository } from '../../common/data-accsess/base-repository.js';
import { ModelNames } from '../../common/data-accsess/model-names.enum.js';

@Injectable()
export class AddonRepository extends BaseRepository<Addon> {
  constructor(
    @InjectModel(ModelNames.Addons)
    private readonly addonModel: Model<AddonDocument>,
  ) {
    super(addonModel as unknown as Model<Addon>);
  }
}
