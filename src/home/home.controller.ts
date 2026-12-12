import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { APi_TAGS } from '../common/swagger/constant.js';
import { HomeService } from './home.service.js';
import { Public } from '../auth/decorator/public.decorator.js';

@ApiTags(APi_TAGS.HOME)
@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @ApiOperation({
    summary: 'Get home page featured sections and restaurant reviews',
    description:
      'Returns restaurant info, active offers, categories, bestSellers, newArrivals, and customer reviews submitted via POST /api/v1/order/{id}/review.',
  })
  @ApiResponse({
    status: 200,
    description: 'restaurant, offers, categories, bestSellers, newArrivals, reviews, shopByCategory, and newCollections',
  })
  @Public()
  @Get()
  async getHomeData() {
    return this.homeService.getHomeData();
  }
}
