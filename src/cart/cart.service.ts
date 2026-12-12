import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { CartRepository } from './repository/cart.repository.js';
import { ProductRepository } from '../products/repository/product.repository.js';
import { AddonRepository } from '../addons/repository/addon.repository.js';
import { CouponRepository } from '../coupons/repository/coupon.repository.js';
import { CouponDiscountType } from '../coupons/schema/coupon.schema.js';
import { PricingService } from '../pricing/pricing.service.js';
import { AddToCartDto, CartAddonDto } from './dtos/add-to-cart.dto.js';
import { UpdateCartQuantityDto } from './dtos/update-cart-quantity.dto.js';
import { CartDocument, CartItemAddon, MAX_ITEM_QUANTITY } from './schema/cart.schema.js';
import { NotFoundException } from '../common/error-handling/custom-excepction/not-found.exception.js';
import { BadRequestException } from '../common/error-handling/custom-excepction/bad-request.exceprions.js';
import { roundMoney } from '../common/utils/money.util.js';
import { ProductPrice } from '../pricing/pricing.types.js';

const PRODUCT_FIELDS =
  'title titleEn titleAr name nameEn nameAr description descriptionEn descriptionAr imageCover price priceAfterDiscount category isAvailable';

export interface PricedCartLineAddon {
  addon: {
    _id: any;
    nameEn?: string;
    nameAr?: string;
    price: number;
    isAvailable: boolean;
  };
  quantity: number;
  price: number;
  total: number;
}

export interface PricedCartLine {
  _id: string;
  product: any;
  quantity: number;
  addons: PricedCartLineAddon[];
  addonsTotal: number;
  notes: string;
  /** Unit price of the product (after promotions, before addons). */
  price: number;
  /** Unit menu price before discounts. */
  basePrice: number;
  /** Unit price including addons (price + addonsTotal). */
  unitTotal: number;
  lineTotal: number;
  promotion?: ProductPrice['promotion'];
  isAvailable: boolean;
  unavailableReason?: string;
}

export interface PricedCart {
  _id: string;
  user: string;
  cartItems: PricedCartLine[];
  couponCode?: string;
  couponDiscountType?: CouponDiscountType;
  couponDiscountValue?: number;
  couponDiscountPercentage?: number;
  couponError?: string;
  /** Sum of available lines (after item promotions, before coupon). */
  subtotal: number;
  couponDiscount: number;
  /** Kept for backwards compatibility: equals subtotal. */
  totalCartPrice: number;
  /** subtotal - couponDiscount (delivery fee is added at checkout). */
  totalPriceAfterDiscount: number;
  hasUnavailableItems: boolean;
  updatedAt?: Date;
}

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
    private readonly addonRepository: AddonRepository,
    private readonly couponRepository: CouponRepository,
    private readonly pricingService: PricingService,
  ) {}

  private addonsKey(addons?: Array<{ addon: any; quantity: number }>): string {
    if (!addons || addons.length === 0) return '';
    return [...addons]
      .map((a) => `${a.addon.toString()}:${a.quantity}`)
      .sort()
      .join(',');
  }

  private async normalizeAddons(addons?: CartAddonDto[]): Promise<CartItemAddon[]> {
    if (!addons || addons.length === 0) return [];

    // Merge duplicate addon IDs in the same request.
    const qtyById = new Map<string, number>();
    for (const entry of addons) {
      const qty = (qtyById.get(entry.addonId) ?? 0) + (entry.quantity ?? 1);
      if (qty > MAX_ITEM_QUANTITY) {
        throw new BadRequestException(`Maximum quantity per addon is ${MAX_ITEM_QUANTITY}`);
      }
      qtyById.set(entry.addonId, qty);
    }

    const ids = [...qtyById.keys()];
    const docs = await this.addonRepository.model.find({ _id: { $in: ids } }).lean();
    const byId = new Map(docs.map((d: any) => [d._id.toString(), d]));

    const normalized: CartItemAddon[] = [];
    for (const id of ids.sort()) {
      const doc = byId.get(id);
      if (!doc) throw new BadRequestException(`Addon not found: ${id}`);
      if (!doc.isAvailable) {
        throw new BadRequestException(`Addon "${doc.nameEn}" is currently unavailable`);
      }
      normalized.push({
        addon: new Types.ObjectId(doc._id),
        quantity: qtyById.get(id)!,
        price: doc.price,
      });
    }
    return normalized;
  }

  /** Hydrated cart for the user, created on first use (atomic upsert). */
  private async getOrCreate(userId: string): Promise<CartDocument> {
    const cart = await this.cartRepository.model.findOneAndUpdate(
      { user: new Types.ObjectId(userId) },
      { $setOnInsert: { user: new Types.ObjectId(userId), cartItems: [], totalCartPrice: 0 } },
      { upsert: true, returnDocument: 'after' },
    );
    return cart as unknown as CartDocument;
  }

  /**
   * Re-prices every line with the current menu prices / promotions, validates
   * the coupon and persists the refreshed totals. Everything the customer sees
   * and everything checkout charges comes from here.
   */
  async priceCart(cart: CartDocument): Promise<PricedCart> {
    const productIds = cart.cartItems.map((i) => i.product);
    const addonIds = [
      ...new Set(
        cart.cartItems.flatMap((i) => (i.addons ?? []).map((a) => a.addon.toString())),
      ),
    ];

    const [products, addonDocs] = await Promise.all([
      this.productRepository.model
        .find({ _id: { $in: productIds } })
        .select(PRODUCT_FIELDS)
        .lean(),
      addonIds.length
        ? this.addonRepository.model.find({ _id: { $in: addonIds } }).lean()
        : Promise.resolve([]),
    ]);

    const byId = new Map(products.map((p: any) => [p._id.toString(), p]));
    const addonsById = new Map(addonDocs.map((a: any) => [a._id.toString(), a]));
    const prices = await this.pricingService.priceProducts(products as any);

    const lines: PricedCartLine[] = cart.cartItems.map((item) => {
      const product = byId.get(item.product.toString());
      const price = product ? prices.get(product._id.toString()) : undefined;

      let unavailableReason: string | undefined;
      if (!product) unavailableReason = 'This item is no longer on the menu';
      else if (!product.isAvailable) unavailableReason = 'This item is currently unavailable';

      const pricedAddons: PricedCartLineAddon[] = (item.addons ?? []).map((entry) => {
        const addonDoc = addonsById.get(entry.addon.toString());
        if (!addonDoc) {
          unavailableReason ??= 'One of the selected addons is no longer available';
        } else if (!addonDoc.isAvailable) {
          unavailableReason ??= `Addon "${addonDoc.nameEn}" is currently unavailable`;
        }
        const addonUnitPrice = addonDoc ? addonDoc.price : entry.price;
        if (addonDoc) entry.price = addonUnitPrice;
        return {
          addon: addonDoc
            ? {
                _id: addonDoc._id,
                nameEn: addonDoc.nameEn,
                nameAr: addonDoc.nameAr,
                price: addonDoc.price,
                isAvailable: addonDoc.isAvailable,
              }
            : {
                _id: entry.addon,
                price: entry.price,
                isAvailable: false,
              },
          quantity: entry.quantity,
          price: addonUnitPrice,
          total: roundMoney(addonUnitPrice * entry.quantity),
        };
      });

      const addonsTotal = roundMoney(pricedAddons.reduce((sum, a) => sum + a.total, 0));
      const unit = price?.finalPrice ?? item.price;
      if (price) item.price = unit;
      const unitTotal = roundMoney(unit + addonsTotal);

      return {
        _id: item._id!.toString(),
        product: product
          ? {
              _id: product._id,
              title: product.nameEn || product.title,
              titleAr: product.nameAr || product.titleAr,
              nameEn: product.nameEn || product.title,
              nameAr: product.nameAr || product.titleAr,
              imageCover: product.imageCover,
              price: product.price,
            }
          : { _id: item.product },
        quantity: item.quantity,
        addons: pricedAddons,
        addonsTotal,
        notes: item.notes ?? '',
        price: unit,
        basePrice: price?.basePrice ?? unit,
        unitTotal,
        lineTotal: roundMoney(unitTotal * item.quantity),
        promotion: price?.promotion,
        isAvailable: !unavailableReason,
        unavailableReason,
      };
    });

    const subtotal = roundMoney(
      lines.filter((l) => l.isAvailable).reduce((sum, l) => sum + l.lineTotal, 0),
    );

    let couponDiscount = 0;
    let couponDiscountType: CouponDiscountType | undefined;
    let couponDiscountValue: number | undefined;
    let couponDiscountPercentage: number | undefined;
    let couponError: string | undefined;
    if (cart.couponCode) {
      const coupon = await this.couponRepository.findOne({
        name: cart.couponCode,
        expire: { $gt: new Date() },
      });
      if (!coupon) {
        couponError = 'Coupon is invalid or expired and was removed';
        cart.couponCode = undefined;
      } else if (coupon.usedBy?.some((id: any) => id.toString() === cart.user.toString())) {
        couponError = 'You have already used this coupon';
        cart.couponCode = undefined;
      } else {
        couponDiscountType = coupon.discountType ?? CouponDiscountType.PERCENTAGE;
        couponDiscountValue = coupon.discount;
        if (couponDiscountType === CouponDiscountType.FIXED) {
          couponDiscount = roundMoney(Math.min(coupon.discount, subtotal));
        } else {
          couponDiscountPercentage = coupon.discount;
          couponDiscount = roundMoney((subtotal * coupon.discount) / 100);
        }
      }
    }

    const total = roundMoney(subtotal - couponDiscount);
    cart.totalCartPrice = subtotal;
    cart.totalPriceAfterDiscount = cart.couponCode ? total : undefined;
    if (cart.isModified()) await cart.save();

    return {
      _id: cart._id.toString(),
      user: cart.user.toString(),
      cartItems: lines,
      couponCode: cart.couponCode,
      couponDiscountType,
      couponDiscountValue,
      couponDiscountPercentage,
      couponError,
      subtotal,
      couponDiscount,
      totalCartPrice: subtotal,
      totalPriceAfterDiscount: total,
      hasUnavailableItems: lines.some((l) => !l.isAvailable),
      updatedAt: cart.updatedAt,
    };
  }

  private async respond(cart: CartDocument, message?: string) {
    const data = await this.priceCart(cart);
    return {
      status: 'success',
      ...(message && { message }),
      numOfCartItems: data.cartItems.length,
      data,
    };
  }

  async getLoggedUserCart(userId: string) {
    return this.respond(await this.getOrCreate(userId));
  }

  /** Same product with the same notes and addons is merged into one line. */
  async addProductToCart(userId: string, dto: AddToCartDto) {
    const product = await this.productRepository.model
      .findById(dto.productId)
      .select(PRODUCT_FIELDS)
      .lean();
    if (!product) throw new NotFoundException('Product not found');
    if (!product.isAvailable) throw new BadRequestException('This item is currently unavailable');

    const normalizedAddons = await this.normalizeAddons(dto.addons);
    const incomingAddonsKey = this.addonsKey(normalizedAddons);

    const cart = await this.getOrCreate(userId);
    const notes = dto.notes?.trim() ?? '';
    const quantity = dto.quantity ?? 1;
    const existing = cart.cartItems.find(
      (i) =>
        i.product.toString() === dto.productId &&
        (i.notes ?? '') === notes &&
        this.addonsKey(i.addons) === incomingAddonsKey,
    );

    const newQuantity = (existing?.quantity ?? 0) + quantity;
    if (newQuantity > MAX_ITEM_QUANTITY) {
      throw new BadRequestException(`Maximum quantity per item is ${MAX_ITEM_QUANTITY}`);
    }

    const { finalPrice } = await this.pricingService.priceProduct(product as any);
    if (existing) {
      existing.quantity = newQuantity;
    } else {
      cart.cartItems.push({
        product: product._id,
        quantity,
        addons: normalizedAddons,
        notes,
        color: dto.color,
        price: finalPrice,
      });
    }
    await cart.save();
    return this.respond(cart, 'Product added to cart successfully');
  }

  async updateCartItem(userId: string, itemId: string, dto: UpdateCartQuantityDto) {
    if (dto.quantity === undefined && dto.notes === undefined && dto.addons === undefined) {
      throw new BadRequestException('Nothing to update (quantity, addons, or notes required)');
    }
    const cart = await this.getOrCreate(userId);
    const item = cart.cartItems.find((i) => i._id?.toString() === itemId);
    if (!item) throw new NotFoundException(`There is no item for this id: ${itemId}`);

    if (dto.quantity !== undefined) item.quantity = dto.quantity;
    if (dto.notes !== undefined) item.notes = dto.notes.trim();
    if (dto.addons !== undefined) {
      item.addons = await this.normalizeAddons(dto.addons);
    }
    await cart.save();
    return this.respond(cart);
  }

  async removeSpecificCartItem(userId: string, itemId: string) {
    const cart = await this.getOrCreate(userId);
    cart.cartItems = cart.cartItems.filter((i) => i._id?.toString() !== itemId) as any;
    await cart.save();
    return this.respond(cart);
  }

  async clearCart(userId: string) {
    const cart = await this.getOrCreate(userId);
    cart.cartItems = [] as any;
    cart.couponCode = undefined;
    await cart.save();
    return this.respond(cart);
  }

  async applyCoupon(userId: string, couponName: string) {
    const code = couponName.toUpperCase().trim();
    const coupon = await this.couponRepository.findOne({ name: code, expire: { $gt: new Date() } });
    if (!coupon) throw new BadRequestException('Coupon is invalid or expired');
    if (coupon.usedBy?.some((id: any) => id.toString() === userId)) {
      throw new BadRequestException('You have already used this coupon');
    }

    const cart = await this.getOrCreate(userId);
    if (!cart.cartItems.length) throw new BadRequestException('Your cart is empty');
    cart.couponCode = code;
    await cart.save();
    return this.respond(cart, 'Coupon applied successfully');
  }

  async removeCoupon(userId: string) {
    const cart = await this.getOrCreate(userId);
    cart.couponCode = undefined;
    await cart.save();
    return this.respond(cart);
  }

  /** Used by checkout: the user's own cart, freshly priced. */
  async getPricedCartForCheckout(userId: string) {
    const cart = await this.getOrCreate(userId);
    return { cart, priced: await this.priceCart(cart) };
  }

  /**
   * Atomically empties the cart only if it is still the version that was
   * priced (same updatedAt, not empty). Returns null when it changed.
   */
  async claimCartForOrder(cartId: Types.ObjectId, updatedAt: Date | undefined, session: any) {
    return this.cartRepository.model.findOneAndUpdate(
      { _id: cartId, updatedAt, 'cartItems.0': { $exists: true } },
      { $set: { cartItems: [], totalCartPrice: 0 }, $unset: { couponCode: 1, totalPriceAfterDiscount: 1 } },
      { session, returnDocument: 'after' },
    );
  }

  /** Used after a successful checkout. */
  async emptyCart(userId: string, session?: any) {
    await this.cartRepository.model.updateOne(
      { user: new Types.ObjectId(userId) },
      { $set: { cartItems: [], totalCartPrice: 0 }, $unset: { couponCode: 1, totalPriceAfterDiscount: 1 } },
      { session },
    );
  }
}
