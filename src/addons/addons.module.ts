import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ModelNames } from '../common/data-accsess/model-names.enum.js';
import { AddonSchema } from './schema/addon.schema.js';
import { AddonRepository } from './repository/addon.repository.js';
import { AddonsController } from './addons.controller.js';
import { AddonsService } from './addons.service.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: ModelNames.Addons, schema: AddonSchema }])],
  controllers: [AddonsController],
  providers: [AddonsService, AddonRepository],
  exports: [AddonsService, AddonRepository],
})
export class AddonsModule {}
