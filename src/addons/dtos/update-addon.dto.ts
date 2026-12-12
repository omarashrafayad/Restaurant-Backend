import { PartialType } from '@nestjs/swagger';
import { CreateAddonDto } from './create-addon.dto.js';

export class UpdateAddonDto extends PartialType(CreateAddonDto) {}
