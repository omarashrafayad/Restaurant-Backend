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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageUploadOptions } from '../common/files/upload-options.js';
import { processAndSaveImage } from '../common/files/utils/file.util.js';
import { ApiTags } from '@nestjs/swagger';
import { APi_TAGS } from '../common/swagger/constant.js';
import { PromotionsService } from './promotions.service.js';
import { CreatePromotionDto } from './dtos/create-promotion.dto.js';
import { UpdatePromotionDto } from './dtos/update-promotion.dto.js';
import { ApplyQuickDiscountDto, RemoveQuickDiscountDto } from './dtos/quick-discount.dto.js';
import { PaginationDto } from '../common/data-accsess/dto/pagination.dto.js';
import { Public } from '../auth/decorator/public.decorator.js';
import { Authorize } from '../auth/decorator/roles.decorator.js';
import { Roles } from '../common/constants/roles.constant.js';
import {
  CreatePromotionSwagger,
  FindAllPromotionsSwagger,
  FindPromotionByIdSwagger,
  UpdatePromotionSwagger,
  DeletePromotionSwagger,
  ActivePromotionsSwagger,
  QuickApplySwagger,
  QuickRemoveSwagger,
} from './swagger/index.js';

@ApiTags(APi_TAGS.PROMOTIONS)
@Controller('promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @ActivePromotionsSwagger()
  @Public()
  @Get('active')
  async getActivePromotions() {
    return this.promotionsService.getActive();
  }

  @QuickApplySwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Post('quick-apply')
  async applyQuickDiscount(@Body() body: ApplyQuickDiscountDto) {
    return this.promotionsService.applyQuick(body);
  }

  @QuickRemoveSwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Post('quick-remove')
  async removeQuickDiscount(@Body() body: RemoveQuickDiscountDto) {
    return this.promotionsService.removeQuick(body);
  }

  @FindAllPromotionsSwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Get()
  async getAllPromotions(@Query() query: PaginationDto) {
    return this.promotionsService.findAll(query);
  }

  @CreatePromotionSwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Post()
  @UseInterceptors(FileInterceptor('banner', imageUploadOptions))
  async createPromotion(
    @Body() body: CreatePromotionDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      body.banner = await processAndSaveImage(file.buffer, 'promotions', 'banner', 1200, 600);
    }
    return this.promotionsService.create(body);
  }

  @FindPromotionByIdSwagger()
  @Public()
  @Get(':id')
  async getPromotionById(@Param('id') id: string) {
    return this.promotionsService.findById(id);
  }

  @UpdatePromotionSwagger()
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('banner', imageUploadOptions))
  async updatePromotion(
    @Param('id') id: string,
    @Body() body: UpdatePromotionDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      body.banner = await processAndSaveImage(file.buffer, 'promotions', 'banner', 1200, 600);
    }
    return this.promotionsService.update(id, body);
  }

  @DeletePromotionSwagger()
  @Authorize(Roles.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePromotion(@Param('id') id: string) {
    return this.promotionsService.delete(id);
  }
}
