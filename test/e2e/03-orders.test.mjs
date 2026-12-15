import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { api, setupApp, signup, staff, createZone, createCategory, createProduct, readyCustomer, uniq } from './helpers.mjs';

let admin;
setupApp(async () => {
  admin = await staff('admin');
  await api('PATCH', '/settings', { phone: '01000000000', whatsapp: '201000000000' }, admin.token);
});

describe('M3 - checkout', () => {
  it('preview shows delivery fee, minimum order and blocking issues', async () => {
    const zone = await createZone(admin.token, { deliveryFee: 30, minOrderAmount: 150 });
    const c = await readyCustomer(admin.token, { zone, price: 100 });
    let res = await api('POST', '/order/preview', {}, c.token);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.deliveryFee, 30);
    assert.equal(res.body.data.canPlaceOrder, false);
    assert.match(res.body.data.issues[0], /Minimum order/);
    assert.equal((await api('POST', '/order', {}, c.token)).status, 400);

    await api('POST', '/cart', { productId: c.products[0]._id }, c.token);
    res = await api('POST', '/order/preview', {}, c.token);
    assert.equal(res.body.data.canPlaceOrder, true);
    assert.equal(res.body.data.subtotal, 200);
    assert.equal(res.body.data.total, 230);
  });

  it('places an order with item notes, snapshot, number, and restaurant contact', async () => {
    const zone = await createZone(admin.token, { deliveryFee: 20, estimatedDeliveryMinutes: 35 });
    const c = await readyCustomer(admin.token, { zone, price: 90 });
    await api('POST', '/cart', { productId: c.products[0]._id, notes: 'بدون بصل', quantity: 2 }, c.token);

    const res = await api('POST', '/order', { notes: 'كلمني لما توصل' }, c.token);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    const order = res.body.data;
    assert.ok(order.orderNumber > 1000);
    assert.equal(order.status, 'pending');
    assert.equal(order.subtotal, 270);
    assert.equal(order.shippingPrice, 20);
    assert.equal(order.totalOrderPrice, 290);
    assert.equal(order.notes, 'كلمني لما توصل');
    assert.ok(order.cartItems.some((i) => i.notes === 'بدون بصل' && i.quantity === 2));
    assert.ok(order.cartItems[0].title);
    assert.equal(order.restaurant.phone, '01000000000');
    assert.equal(order.customer.phone, '01012345678');
    assert.equal(order.shippingAddress.city, zone.name);
    assert.equal(order.canCancel, true);
    assert.equal(order.estimatedDeliveryMinutes, 35);

    const cart = await api('GET', '/cart', null, c.token);
    assert.equal(cart.body.data.cartItems.length, 0, 'cart emptied');
  });

  it('blocks orders when the restaurant is paused', async () => {
    const c = await readyCustomer(admin.token);
    await api('PATCH', '/settings/accepting-orders', { acceptingOrders: false }, admin.token);
    const res = await api('POST', '/order', {}, c.token);
    await api('PATCH', '/settings/accepting-orders', { acceptingOrders: true }, admin.token);
    assert.equal(res.status, 400);
  });

  it('blocks orders placed outside working hours with an error message', async () => {
    const c = await readyCustomer(admin.token);
    // Mark all days closed via dedicated opening-hours endpoint
    const setClosed = await api(
      'PATCH',
      '/settings/opening-hours',
      { dailyOpen: '12:00', dailyClose: '23:00', closedDays: [0, 1, 2, 3, 4, 5, 6] },
      admin.token,
    );
    assert.equal(setClosed.status, 200, JSON.stringify(setClosed.body));
    assert.equal(setClosed.body.data.isOpen, false);
    assert.equal(setClosed.body.data.withinOpeningHours, false);

    const preview = await api('POST', '/order/preview', {}, c.token);
    assert.equal(preview.status, 200);
    assert.equal(preview.body.data.canPlaceOrder, false);
    assert.ok(preview.body.data.issues[0]);

    const orderRes = await api('POST', '/order', {}, c.token);
    // Reset opening hours before assertions so later tests stay open
    await api('PATCH', '/settings/opening-hours', { openingHours: [] }, admin.token);
    assert.equal(orderRes.status, 400);
    assert.ok(orderRes.body.errors[0].message);
  });

  it('blocks orders with unavailable items and with no address', async () => {
    const c = await readyCustomer(admin.token);
    await api('PATCH', `/products/${c.products[0]._id}`, { isAvailable: false }, admin.token);
    assert.equal((await api('POST', '/order', {}, c.token)).status, 400);

    const noAddress = await signup();
    const cat = await createCategory(admin.token);
    const p = await createProduct(admin.token, cat._id);
    await api('POST', '/cart', { productId: p._id }, noAddress.token);
    const res = await api('POST', '/order', {}, noAddress.token);
    assert.equal(res.status, 400);
    assert.match(res.body.errors[0].message, /address/i);
  });

  it('allows orders inside Madinaty & El Shorouk and rejects coordinates outside delivery zone', async () => {
    const c = await readyCustomer(admin.token);

    // Outside delivery zone (Downtown Cairo) -> rejected with 400
    const outside = await api('POST', '/order', { coordinates: { lat: 30.0444, lng: 31.2357 } }, c.token);
    assert.equal(outside.status, 400);
    assert.match(outside.body.errors[0].message, /outside the delivery zone|خارج نطاق التوصيل/i);

    // Check location helper endpoint
    const checkOut = await api('GET', '/delivery-zones/check-location?lat=30.0444&lng=31.2357');
    assert.equal(checkOut.status, 200);
    assert.equal(checkOut.body.data.inDeliveryZone, false);

    const checkShorouk = await api('GET', '/delivery-zones/check-location?lat=30.145&lng=31.635');
    assert.equal(checkShorouk.status, 200);
    assert.equal(checkShorouk.body.data.inDeliveryZone, true);
    assert.equal(checkShorouk.body.data.area.key, 'shorouk');

    // Inside El Shorouk -> succeeds
    const inside = await api('POST', '/order', { coordinates: { lat: 30.145, lng: 31.635 } }, c.token);
    assert.equal(inside.status, 201, JSON.stringify(inside.body));
  });

  it('supports product addons in cart, checkout, and reorder', async () => {
    const fries = (
      await api('POST', '/addons', { nameEn: 'Small Fries Packet', nameAr: 'باكت بطاطس صغير', price: 30 }, admin.token)
    ).body.data;
    const combo = (
      await api('POST', '/addons', { nameEn: 'Combo', nameAr: 'كومبو', price: 70 }, admin.token)
    ).body.data;

    const cat = await createCategory(admin.token);
    const p = await createProduct(admin.token, cat._id, { price: 135, addons: [fries._id, combo._id] });
    assert.equal(p.quantity, undefined);
    assert.equal(p.trackStock, undefined);
    assert.equal(p.addons.length, 2);

    const zone = await createZone(admin.token, { deliveryFee: 20 });
    const customer = await signup();
    await api('POST', '/addresses', { zone: zone._id, details: 'Street 5' }, customer.token);

    // Add chicken burger (135) + 1 small fries (30) = 165
    const cartRes = await api(
      'POST',
      '/cart',
      { productId: p._id, quantity: 1, addons: [{ addonId: fries._id, quantity: 1 }] },
      customer.token,
    );
    assert.equal(cartRes.status, 201, JSON.stringify(cartRes.body));
    assert.equal(cartRes.body.data.cartItems[0].addonsTotal, 30);
    assert.equal(cartRes.body.data.cartItems[0].unitTotal, 165);
    assert.equal(cartRes.body.data.subtotal, 165);

    const orderRes = await api('POST', '/order', {}, customer.token);
    assert.equal(orderRes.status, 201, JSON.stringify(orderRes.body));
    assert.equal(orderRes.body.data.subtotal, 165);
    assert.equal(orderRes.body.data.totalOrderPrice, 185);
    assert.equal(orderRes.body.data.cartItems[0].addons.length, 1);
    assert.equal(orderRes.body.data.cartItems[0].addons[0].nameAr, 'باكت بطاطس صغير');
  });
});

describe('M3 - order lifecycle', () => {
  async function placeOrder(extra = {}) {
    const c = await readyCustomer(admin.token, extra);
    const res = await api('POST', '/order', {}, c.token);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    return { customer: c, order: res.body.data };
  }

  it('staff see new orders with customer details and can search by number', async () => {
    const { order } = await placeOrder();
    const list = await api('GET', '/order?status=pending', null, admin.token);
    const found = list.body.data.find((o) => o._id === order._id);
    assert.ok(found);
    assert.equal(found.customer.phone, '01012345678');
    const search = await api('GET', `/order?keyword=%23${order.orderNumber}`, null, admin.token);
    assert.equal(search.body.data.length, 1);
  });

  it('accept -> preparing -> on the way (with delivery) -> delivered with countdown and timeline', async () => {
    const driver = await staff('delivery');
    const otherDriver = await staff('delivery');
    const { customer, order } = await placeOrder();
    let res = await api('PATCH', `/order/${order._id}/accept`, { estimatedDeliveryMinutes: 30 }, admin.token);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.estimatedDeliveryTime);
    assert.ok(res.body.data.remainingMinutes >= 29 && res.body.data.remainingMinutes <= 30);

    assert.equal((await api('PATCH', `/order/${order._id}/accept`, {}, admin.token)).status, 400, 'cannot accept twice');
    assert.equal((await api('PATCH', `/order/${order._id}/reject`, { reason: 'x' }, admin.token)).status, 400, 'cannot reject after accept');
    assert.equal((await api('PATCH', `/order/${order._id}/cancel`, {}, customer.token)).status, 400, 'customer cannot cancel after accept');

    // preparing
    res = await api('PATCH', `/order/${order._id}/status`, { status: 'preparing' }, admin.token);
    assert.equal(res.status, 200);

    // on_the_way requires a valid delivery user ID
    assert.equal((await api('PATCH', `/order/${order._id}/status`, { status: 'on_the_way' }, admin.token)).status, 400);
    assert.equal((await api('PATCH', `/order/${order._id}/status`, { status: 'on_the_way', deliveryId: customer.user._id }, admin.token)).status, 400);

    res = await api('PATCH', `/order/${order._id}/status`, { status: 'on_the_way', deliveryId: driver.user._id }, admin.token);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.delivery.name, driver.user.name);

    // Delivery driver sees only their assigned orders via token
    const myDeliveryOrders = await api('GET', '/order/delivery', null, driver.token);
    assert.equal(myDeliveryOrders.status, 200);
    assert.ok(myDeliveryOrders.body.data.some((o) => o._id === order._id && o.delivery.name === driver.user.name));
    const otherDeliveryOrders = await api('GET', '/order/delivery', null, otherDriver.token);
    assert.equal(otherDeliveryOrders.body.data.length, 0);

    // Delivery driver cannot call non-deliver steps or deliver another driver's order
    assert.equal((await api('PATCH', `/order/${order._id}/status`, { status: 'delivered' }, driver.token)).status, 403);
    assert.equal((await api('PATCH', `/order/${order._id}/deliver`, null, otherDriver.token)).status, 403);

    // Assigned delivery driver marks order delivered
    res = await api('PATCH', `/order/${order._id}/deliver`, null, driver.token);
    assert.equal(res.status, 200, JSON.stringify(res.body));

    const final = res.body.data;
    assert.equal(final.status, 'delivered');
    assert.equal(final.isPaid, true, 'cash collected on delivery');
    assert.equal(final.remainingMinutes, 0);
    assert.deepEqual(final.statusHistory.map((h) => h.status), ['pending', 'accepted', 'preparing', 'on_the_way', 'delivered']);
    assert.equal(final.canReview, false, 'delivery view');
    const mine = await api('GET', `/order/${order._id}`, null, customer.token);
    assert.equal(mine.body.data.canReview, true);
  });

  it('a coupon can only be used once per user', async () => {
    const code = uniq('ONCE').toUpperCase();
    const couponRes = await api(
      'POST',
      '/coupon',
      { name: code, expire: new Date(Date.now() + 86400000).toISOString(), discountType: 'fixed', discount: 25 },
      admin.token,
    );
    assert.equal(couponRes.status, 201);

    const c = await readyCustomer(admin.token, { price: 100 });
    assert.equal((await api('PATCH', '/cart/applyCoupon', { coupon: code }, c.token)).status, 200);
    const firstOrder = await api('POST', '/order', {}, c.token);
    assert.equal(firstOrder.status, 201, JSON.stringify(firstOrder.body));
    assert.equal(firstOrder.body.data.couponDiscount, 25);

    // Same user cannot apply the same coupon again
    await api('POST', '/cart', { productId: c.products[0]._id }, c.token);
    const reuse = await api('PATCH', '/cart/applyCoupon', { coupon: code }, c.token);
    assert.equal(reuse.status, 400);

    // A different user can still use the coupon once
    const c2 = await readyCustomer(admin.token, { price: 100 });
    assert.equal((await api('PATCH', '/cart/applyCoupon', { coupon: code }, c2.token)).status, 200);
  });

  it('reject requires a reason and reverses sold count', async () => {
    const cat = await createCategory(admin.token);
    const p = await createProduct(admin.token, cat._id);
    const { order, customer } = await placeOrder({ items: [p] });
    assert.equal((await api('GET', `/products/${p._id}`)).body.data.sold, 1);
    assert.equal((await api('PATCH', `/order/${order._id}/reject`, { reason: '' }, admin.token)).status, 400);
    const res = await api('PATCH', `/order/${order._id}/reject`, { reason: 'خارج نطاق التوصيل' }, admin.token);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.rejectionReason, 'خارج نطاق التوصيل');
    assert.equal((await api('GET', `/products/${p._id}`)).body.data.sold, 0);
    const mine = await api('GET', `/order/${order._id}`, null, customer.token);
    assert.equal(mine.body.data.status, 'rejected');
  });

  it('customer can cancel only while pending', async () => {
    const { order, customer } = await placeOrder();
    const res = await api('PATCH', `/order/${order._id}/cancel`, { reason: 'Ordered by mistake' }, customer.token);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'cancelled');
    assert.equal(res.body.data.cancelledBy, 'customer');
  });

  it('two cashiers accepting at once: exactly one wins', async () => {
    const { order } = await placeOrder();
    const manager = await staff('manager');
    const results = await Promise.all([
      api('PATCH', `/order/${order._id}/accept`, {}, admin.token),
      api('PATCH', `/order/${order._id}/accept`, {}, manager.token),
    ]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
  });

  it('customers cannot see, cancel or accept other customers orders', async () => {
    const { order } = await placeOrder();
    const other = await signup();
    assert.equal((await api('GET', `/order/${order._id}`, null, other.token)).status, 404);
    assert.equal((await api('PATCH', `/order/${order._id}/cancel`, {}, other.token)).status, 404);
    assert.equal((await api('PATCH', `/order/${order._id}/accept`, {}, other.token)).status, 403);
    const list = await api('GET', '/order', null, other.token);
    assert.equal(list.body.data.length, 0);
  });

  it('rating with stars + comment only after delivery, once, and appears in /home reviews', async () => {
    const driver = await staff('delivery');
    const { order, customer } = await placeOrder();
    assert.equal((await api('POST', `/order/${order._id}/review`, { ratings: 5 }, customer.token)).status, 400);
    await api('PATCH', `/order/${order._id}/accept`, {}, admin.token);
    await api('PATCH', `/order/${order._id}/status`, { status: 'on_the_way', deliveryId: driver.user._id }, admin.token);
    await api('PATCH', `/order/${order._id}/deliver`, null, driver.token);
    const res = await api('POST', `/order/${order._id}/review`, { ratings: 4, comment: 'الأكل كان سخن' }, customer.token);
    assert.equal(res.status, 201);
    assert.equal(res.body.data.review.ratings, 4);
    assert.equal((await api('POST', `/order/${order._id}/review`, { ratings: 1 }, customer.token)).status, 400);

    const home = await api('GET', '/home');
    assert.equal(home.status, 200);
    assert.equal(home.body.data.topRated, undefined);
    assert.equal(home.body.data.trendingNow, undefined);
    assert.ok(Array.isArray(home.body.data.reviews));
    assert.ok(home.body.data.reviews.some((r) => r.orderId === order._id && r.ratings === 4 && r.comment === 'الأكل كان سخن'));
  });

  it('active orders endpoint and reorder', async () => {
    const { order, customer } = await placeOrder();
    const active = await api('GET', '/order/active', null, customer.token);
    assert.equal(active.body.results, 1);
    assert.equal(active.body.restaurant.phone, '01000000000');

    const re = await api('POST', `/order/${order._id}/reorder`, null, customer.token);
    assert.equal(re.status, 201);
    assert.equal(re.body.data.cartItems.length, 1);
  });
});
