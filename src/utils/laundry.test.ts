import test from 'node:test';
import assert from 'node:assert/strict';
import { LAUNDRY_PACKAGES, SEED_ORDERS } from '../data/catalog';
import {
  applyOrderUpdate,
  calculateOrderPricing,
  canCancelOrder,
  estimateDeliveryWindow,
  filterOrders,
  filterPackages,
  formatRupiah,
  formatStatusTimestamp,
  generateOrderCode,
  getNextOrderStatus,
  isValidIndonesianPhone,
  isValidOrderStatus,
  upsertOrderRecord,
  validateOrderForm,
} from './laundry';

test('formatRupiah formats Indonesian currency consistently', () => {
  assert.equal(formatRupiah(0), 'Rp0');
  assert.equal(formatRupiah(6000), 'Rp6.000');
  assert.equal(formatRupiah(199000), 'Rp199.000');
  assert.equal(formatRupiah(-500), 'Rp0');
});

test('calculateOrderPricing enforces min quantity, add-ons, free delivery threshold, and promos', () => {
  const ironPkg = LAUNDRY_PACKAGES.find((p) => p.id === 'cuci-setrika-rapi')!;

  // Below minQty (2 -> clamped to 3 kg) in distant area with no promo
  const smallOrder = calculateOrderPricing({
    pkg: ironPkg,
    qty: 2,
    deliveryMode: 'pickup_delivery',
    areaId: 'area-selatan',
    selectedAddOnIds: ['pisah-putih'],
    promoCodeInput: '',
  });
  assert.equal(smallOrder.basePrice, 25500); // 3 * 8500
  assert.equal(smallOrder.addOnsTotal, 4000);
  assert.equal(smallOrder.deliveryFee, 8000);
  assert.equal(smallOrder.total, 37500);

  // 5 kg unlocks free delivery + MABA15 applies 15% off subtotal
  const promoOrder = calculateOrderPricing({
    pkg: ironPkg,
    qty: 5,
    deliveryMode: 'pickup_delivery',
    areaId: 'area-selatan',
    selectedAddOnIds: [],
    promoCodeInput: 'maba15',
  });
  assert.equal(promoOrder.subtotal, 42500);
  assert.equal(promoOrder.deliveryFee, 0);
  assert.equal(promoOrder.discountAmount, 6375);
  assert.equal(promoOrder.appliedPromoCode, 'MABA15');
  assert.equal(promoOrder.total, 36125);

  // Invalid promo surfaces Indonesian error
  const badPromo = calculateOrderPricing({
    pkg: ironPkg,
    qty: 3,
    deliveryMode: 'drop_off',
    areaId: 'area-barat',
    selectedAddOnIds: [],
    promoCodeInput: 'SALAH99',
  });
  assert.equal(badPromo.deliveryFee, 0);
  assert.equal(badPromo.appliedPromoCode, null);
  assert.ok(badPromo.promoError && badPromo.promoError.includes('SALAH99'));
});

test('KOSHEMAT waives delivery fee and deducts Rp5.000', () => {
  const foldPkg = LAUNDRY_PACKAGES.find((p) => p.id === 'cuci-lipat-reguler')!;
  const res = calculateOrderPricing({
    pkg: foldPkg,
    qty: 4,
    deliveryMode: 'pickup_delivery',
    areaId: 'area-barat',
    selectedAddOnIds: [],
    promoCodeInput: 'KOSHEMAT',
  });
  assert.equal(res.subtotal, 24000);
  assert.equal(res.deliveryFee, 0);
  assert.equal(res.discountAmount, 5000);
  assert.equal(res.total, 19000);
});

test('isValidIndonesianPhone validates common Indonesian mobile formats', () => {
  assert.equal(isValidIndonesianPhone('081234567890'), true);
  assert.equal(isValidIndonesianPhone('+62 857-1234-5678'), true);
  assert.equal(isValidIndonesianPhone('62812345678'), true);
  assert.equal(isValidIndonesianPhone('12345'), false);
  assert.equal(isValidIndonesianPhone('0215551234'), false);
});

test('validateOrderForm catches missing required student and dorm details', () => {
  const errors = validateOrderForm({
    packageId: 'cuci-lipat-reguler',
    qty: 1,
    deliveryMode: 'pickup_delivery',
    fragrance: 'Fresh Cotton',
    selectedAddOnIds: [],
    customerName: 'A',
    phone: '0812',
    dormAddress: 'Kos',
    areaId: 'area-timur',
    pickupDate: '2026-12-29',
    pickupSlotId: 'slot-pagi',
    paymentMethod: 'cod',
    courierNote: '',
    promoCodeInput: '',
  });
  assert.ok(errors.qty);
  assert.ok(errors.customerName);
  assert.ok(errors.phone);
  assert.ok(errors.dormAddress);
});

test('estimateDeliveryWindow adds turnaround hours to pickup slot end time', () => {
  const label = estimateDeliveryWindow({
    pickupDate: '2026-12-29',
    pickupSlotId: 'slot-pagi',
    turnaroundHours: 6,
  });
  assert.ok(label.includes('16.00 WIB'));
});

test('order status progression follows all 5 requested stages and cancellation rules', () => {
  assert.equal(getNextOrderStatus('waiting_pickup'), 'washing');
  assert.equal(getNextOrderStatus('washing'), 'ironing');
  assert.equal(getNextOrderStatus('ironing'), 'ready_to_deliver');
  assert.equal(getNextOrderStatus('ready_to_deliver'), 'completed');
  assert.equal(getNextOrderStatus('completed'), null);
  assert.equal(getNextOrderStatus('cancelled'), null);

  assert.equal(canCancelOrder('waiting_pickup'), true);
  assert.equal(canCancelOrder('washing'), false);
  assert.equal(canCancelOrder('ironing'), false);
  assert.equal(canCancelOrder('ready_to_deliver'), false);
  assert.equal(canCancelOrder('completed'), false);

  assert.equal(isValidOrderStatus('ironing'), true);
  assert.equal(isValidOrderStatus('invalid_status'), false);
});

test('upsertOrderRecord and applyOrderUpdate stay idempotent and respect timestamps', () => {
  const base = SEED_ORDERS[0];
  const deduped = upsertOrderRecord(SEED_ORDERS, base);
  assert.equal(deduped.length, SEED_ORDERS.length);

  const stale = {
    ...base,
    status: 'waiting_pickup' as const,
    updatedAt: '2020-01-01T00:00:00.000Z',
  };
  const ignored = applyOrderUpdate(SEED_ORDERS, stale);
  assert.equal(ignored.changed, false);
  assert.equal(ignored.orders.find((o) => o.id === base.id)?.status, base.status);

  const newer = {
    ...base,
    status: 'ironing' as const,
    updatedAt: '2026-12-30T12:00:00.000Z',
    statusHistory: [
      ...base.statusHistory,
      { status: 'ironing' as const, timestamp: '2026-12-30T12:00:00.000Z', note: 'Masuk setrika' },
    ],
  };
  const updated = applyOrderUpdate(SEED_ORDERS, newer);
  assert.equal(updated.changed, true);
  assert.equal(updated.orders.find((o) => o.id === base.id)?.status, 'ironing');
  assert.equal(updated.orders.find((o) => o.id === base.id)?.statusHistory.length, 3);
});

test('formatStatusTimestamp returns readable Indonesian WIB timestamp', () => {
  const formatted = formatStatusTimestamp('2026-12-29T10:30:00.000Z');
  assert.ok(formatted.includes('WIB'));
  assert.ok(formatted.includes('·'));
});

test('generateOrderCode increments past highest existing order code', () => {
  const code = generateOrderCode(SEED_ORDERS);
  assert.equal(code, 'LR-2042');
});

test('filterPackages and filterOrders narrow lists accurately', () => {
  assert.equal(filterPackages(LAUNDRY_PACKAGES, 'express').length, 2);
  assert.equal(filterPackages(LAUNDRY_PACKAGES, 'all').length, LAUNDRY_PACKAGES.length);
  assert.equal(filterOrders(SEED_ORDERS, 'active', '').length, 2);
  assert.equal(filterOrders(SEED_ORDERS, 'completed', '').length, 1);
  assert.equal(filterOrders(SEED_ORDERS, 'all', 'LR-2041').length, 1);
  assert.equal(filterOrders(SEED_ORDERS, 'all', 'nadia').length, 1);
});
