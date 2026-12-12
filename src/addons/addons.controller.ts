import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { APi_TAGS } from '../common/swagger/constant.js';
import { AddonsService } from './addons.service.js';
import { CreateAddonDto } from './dtos/create-addon.dto.js';
import { UpdateAddonDto } from './dtos/update-addon.dto.js';
import { QueryAddonsDto } from './dtos/query-addons.dto.js';
import { Public } from '../auth/decorator/public.decorator.js';
import { Authorize } from '../auth/decorator/roles.decorator.js';
import { Roles } from '../common/constants/roles.constant.js';
import {
  CreateAddonSwagger,
  DeleteAddonSwagger,
  FindAddonByIdSwagger,
  FindAllAddonsSwagger,
  ManageAddonsSwagger,
  UpdateAddonSwagger,
} from './swagger/index.js';

@ApiTags(APi_TAGS.ADDONS)
@Controller('addons')
export class AddonsController {
  constructor(private readonly addonsService: AddonsService) {}

  @FindAllAddonsSwagger()
  @Public()
  @Get()
  findAll(@Query() query: QueryAddonsDto) {
    return this.addonsService.findAll(query, false);
  }

  @ManageAddonsSwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Get('manage')
  manage(@Query() query: QueryAddonsDto) {
    return this.addonsService.findAll(query, true);
  }

  @FindAddonByIdSwagger()
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.addonsService.findById(id);
  }

  @CreateAddonSwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Post()
  create(@Body() body: CreateAddonDto) {
    return this.addonsService.create(body);
  }

  @UpdateAddonSwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateAddonDto) {
    return this.addonsService.update(id, body);
  }

  @DeleteAddonSwagger()
  @Authorize(Roles.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.addonsService.delete(id);
  }
}
