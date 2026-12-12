import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { CategoriesService } from '../categories/categories.service.js';
import { ProductRepository } from '../products/repository/product.repository.js';
import { ProductResponseDto } from '../products/dtos/product-response.dto.js';
import { PricingService } from '../pricing/pricing.service.js';
import { PromotionsService } from '../promotions/promotions.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { OrderRepository } from '../orders/repository/order.repository.js';

const CARD_FIELDS = 'title titleEn titleAr name nameEn nameAr description descriptionEn descriptionAr imageCover price priceAfterDiscount category addons ratingsAverage ratingsQuantity sold isAvailable';

@Injectable()
export class HomeService {
  constructor(
    private readonly categoriesService: CategoriesService,
    private readonly productRepository: ProductRepository,
    private readonly pricing: PricingService,
    private readonly promotionsService: PromotionsService,
    private readonly settingsService: SettingsService,
    private readonly orderRepository: OrderRepository,
  ) {}

  private async cards(sort: string, limit: number) {
    const products = await this.productRepository.model
      .find({ isAvailable: true })
      .select(CARD_FIELDS)
      .populate({ path: 'addons', select: '_id nameEn nameAr price isAvailable' })
      .sort(sort)
      .limit(limit)
      .lean();
    const priced = await this.pricing.decorateProducts(products as any[]);
    return priced.map((p) => plainToInstance(ProductResponseDto, p, { excludeExtraneousValues: true }));
  }

  /** Customer reviews of the restaurant submitted via POST /api/v1/order/:id/review. */
  private async getRestaurantReviews(limit = 10) {
    const reviewedOrders = await this.orderRepository.model
      .find({ 'review.ratings': { $exists: true } })
      .select('orderNumber customer.name user review')
      .populate({ path: 'user', select: 'name profileImg' })
      .sort({ 'review.createdAt': -1 })
      .limit(limit)
      .lean();

    return reviewedOrders.map((order: any) => ({
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      customerName: order.customer?.name || order.user?.name || 'Customer',
      profileImg: order.user?.profileImg,
      ratings: order.review.ratings,
      comment: order.review.comment,
      createdAt: order.review.createdAt,
    }));
  }

  /** Everything the customer home screen needs in one round trip. */
  async getHomeData() {
    const [restaurant, offers, categories, bestSellers, newArrivals, reviews] = await Promise.all([
      this.settingsService.getPublic(),
      this.promotionsService.getActive(),
      this.categoriesService.findRaw({}, { sort: 'nameEn' }),
      this.cards('-sold', 8),
      this.cards('-createdAt', 8),
      this.getRestaurantReviews(10),
    ]);

    return {
      restaurant,
      offers: offers.data,
      categories,
      bestSellers,
      newArrivals,
      reviews,
      // Legacy keys used by the first version of the app.
      shopByCategory: categories.slice(0, 3),
      newCollections: newArrivals.slice(0, 3),
    };
  }
}
