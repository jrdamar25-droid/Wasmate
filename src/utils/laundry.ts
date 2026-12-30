import {
  CAMPUS_AREAS,
  LAUNDRY_ADD_ONS,
  LAUNDRY_PACKAGES,
  ORDER_STATUS_STEPS,
  PICKUP_SLOTS,
  PROMO_RULES,
} from '../data/catalog';
import type {
  BookingFormValues,
  DeliveryMode,
  LaundryPackage,
  OrderRecord,
  OrderStatus,
  PackageCategory,
  PricingBreakdown,
  ValidationErrors,
} from '../types/laundry';

export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp${formatted}`;
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

export function isValidIndonesianPhone(raw: string): boolean {
  const cleaned = normalizePhone(raw);
  return /^(?:\+?62|0)8[1-9]\d{7,11}$/.test(cleaned);
}

export function calculateOrderPricing(params: {
  pkg: LaundryPackage;
  qty: number;
  deliveryMode: DeliveryMode;
  areaId: string;
  selectedAddOnIds: string[];
  promoCodeInput: string;
}): PricingBreakdown {
  const { pkg, qty, deliveryMode, areaId, selectedAddOnIds, promoCodeInput } = params;
  const effectiveQty = Math.max(pkg.minQty, Math.min(pkg.maxQty, Number.isFinite(qty) ? qty : pkg.minQty));
  const basePrice = pkg.pricePerUnit * effectiveQty;

  const addOnsTotal = selectedAddOnIds.reduce((sum, id) => {
    const addOn = LAUNDRY_ADD_ONS.find((item) => item.id === id);
    if (!addOn) return sum;
    return sum + (addOn.pricingType === 'per_unit' ? addOn.price * effectiveQty : addOn.price);
  }, 0);

  const subtotal = basePrice + addOnsTotal;

  const area = CAMPUS_AREAS.find((item) => item.id === areaId) ?? CAMPUS_AREAS[0];
  let rawDeliveryFee = 0;
  if (deliveryMode === 'pickup_delivery') {
    rawDeliveryFee = area.baseDeliveryFee;
  } else if (deliveryMode === 'pickup_only') {
    rawDeliveryFee = Math.round(area.baseDeliveryFee / 2);
  } else {
    rawDeliveryFee = 0;
  }

  let deliveryFee = rawDeliveryFee;
  let deliveryWaivedReason: string | null = null;

  if (deliveryMode === 'drop_off') {
    deliveryFee = 0;
    deliveryWaivedReason = 'Antar langsung ke outlet';
  } else if (rawDeliveryFee === 0) {
    deliveryWaivedReason = `Gratis area ${area.distanceKm.toFixed(1).replace('.', ',')} km`;
  } else if (pkg.freeDeliveryAlways) {
    deliveryFee = 0;
    deliveryWaivedReason = 'Gratis khusus langganan';
  } else if (pkg.unit === 'kg' && effectiveQty >= 5) {
    deliveryFee = 0;
    deliveryWaivedReason = 'Gratis ongkir (≥ 5 kg)';
  } else if (subtotal >= 50000) {
    deliveryFee = 0;
    deliveryWaivedReason = 'Gratis ongkir (belanja ≥ Rp50.000)';
  }

  const cleanPromo = promoCodeInput.trim().toUpperCase();
  let discountAmount = 0;
  let appliedPromoCode: string | null = null;
  let promoError: string | null = null;

  if (cleanPromo.length > 0) {
    const rule = PROMO_RULES[cleanPromo];
    if (!rule) {
      promoError = `Kode "${cleanPromo}" tidak ditemukan. Coba MABA15 atau KOSHEMAT.`;
    } else if (rule.minSubtotal && subtotal < rule.minSubtotal) {
      promoError = `Kode ${rule.code} butuh minimal transaksi ${formatRupiah(rule.minSubtotal)}.`;
    } else {
      appliedPromoCode = rule.code;
      if (rule.freeDelivery && deliveryFee > 0) {
        deliveryFee = 0;
        deliveryWaivedReason = `Gratis ongkir kode ${rule.code}`;
      }
      if (rule.percentOff) {
        discountAmount = Math.round((subtotal * rule.percentOff) / 100);
      } else if (rule.flatOff) {
        discountAmount = Math.min(subtotal, rule.flatOff);
      }
    }
  }

  const total = Math.max(0, subtotal - discountAmount + deliveryFee);

  return {
    basePrice,
    addOnsTotal,
    subtotal,
    rawDeliveryFee,
    deliveryFee,
    deliveryWaivedReason,
    discountAmount,
    appliedPromoCode,
    promoError,
    total,
  };
}

export function estimateDeliveryWindow(params: {
  pickupDate: string;
  pickupSlotId: string;
  turnaroundHours: number;
}): string {
  const { pickupDate, pickupSlotId, turnaroundHours } = params;
  const slot = PICKUP_SLOTS.find((item) => item.id === pickupSlotId) ?? PICKUP_SLOTS[0];

  const parts = pickupDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return `${turnaroundHours} jam setelah penjemputan`;
  }

  const [year, month, day] = parts;
  const start = new Date(year, month - 1, day, slot.endHour, 0, 0);
  const end = new Date(start.getTime() + turnaroundHours * 60 * 60 * 1000);

  const dateFmt = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
  const hh = String(end.getHours()).padStart(2, '0');
  const mm = String(end.getMinutes()).padStart(2, '0');
  return `${dateFmt.format(end)} · ${hh}.${mm} WIB`;
}

export function validateOrderForm(values: BookingFormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  const pkg = LAUNDRY_PACKAGES.find((item) => item.id === values.packageId);

  if (!pkg) {
    errors.packageId = 'Pilih salah satu paket laundry.';
  } else if (!Number.isFinite(values.qty) || values.qty < pkg.minQty) {
    errors.qty = `Minimal pemesanan ${pkg.minQty} ${pkg.unit} untuk paket ini.`;
  } else if (values.qty > pkg.maxQty) {
    errors.qty = `Maksimal ${pkg.maxQty} ${pkg.unit} per transaksi online.`;
  }

  if (values.customerName.trim().length < 2) {
    errors.customerName = 'Isi nama lengkap minimal 2 huruf.';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Nomor WhatsApp wajib diisi agar kurir mudah menghubungi.';
  } else if (!isValidIndonesianPhone(values.phone)) {
    errors.phone = 'Gunakan format nomor HP Indonesia yang valid (mis. 081234567890).';
  }

  if (values.deliveryMode !== 'drop_off' && values.dormAddress.trim().length < 8) {
    errors.dormAddress = 'Tuliskan nama kos/asrama beserta nomor kamar dengan lengkap.';
  }

  if (!values.pickupDate) {
    errors.pickupDate = 'Pilih tanggal penjemputan.';
  }

  if (!values.pickupSlotId) {
    errors.pickupSlotId = 'Pilih slot jam penjemputan.';
  }

  return errors;
}

export function getNextOrderStatus(current: OrderStatus): OrderStatus | null {
  if (current === 'cancelled' || current === 'completed') return null;
  const idx = ORDER_STATUS_STEPS.findIndex((step) => step.status === current);
  if (idx === -1 || idx >= ORDER_STATUS_STEPS.length - 1) return null;
  return ORDER_STATUS_STEPS[idx + 1].status;
}

export function canCancelOrder(status: OrderStatus): boolean {
  return status === 'waiting_pickup';
}

export function upsertOrderRecord(orders: OrderRecord[], incoming: OrderRecord): OrderRecord[] {
  const existingIndex = orders.findIndex((order) => order.id === incoming.id);
  if (existingIndex === -1) {
    return [incoming, ...orders];
  }
  const existing = orders[existingIndex];
  if (Date.parse(incoming.updatedAt) < Date.parse(existing.updatedAt)) {
    return orders;
  }
  const next = [...orders];
  next[existingIndex] = incoming;
  return next;
}

export function applyOrderUpdate(
  orders: OrderRecord[],
  updated: OrderRecord,
): { orders: OrderRecord[]; changed: boolean } {
  const existingIndex = orders.findIndex((order) => order.id === updated.id);
  if (existingIndex === -1) {
    return { orders: [updated, ...orders], changed: true };
  }
  const existing = orders[existingIndex];
  if (Date.parse(updated.updatedAt) < Date.parse(existing.updatedAt)) {
    return { orders, changed: false };
  }
  const changed =
    existing.status !== updated.status ||
    existing.updatedAt !== updated.updatedAt ||
    (existing.statusHistory?.length ?? 0) !== (updated.statusHistory?.length ?? 0);
  const next = [...orders];
  next[existingIndex] = updated;
  return { orders: next, changed };
}

export function formatStatusTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp;
  const dateFmt = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  });
  const timeFmt = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${dateFmt.format(date)} · ${timeFmt.format(date).replace(':', '.')} WIB`;
}

export function isValidOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === 'waiting_pickup' ||
    value === 'washing' ||
    value === 'ironing' ||
    value === 'ready_to_deliver' ||
    value === 'completed' ||
    value === 'cancelled'
  );
}

export function generateOrderCode(existingOrders: Pick<OrderRecord, 'code'>[]): string {
  const existing = new Set(existingOrders.map((order) => order.code));
  const highest = existingOrders.reduce((max, order) => {
    const match = /LR-(\d+)/.exec(order.code);
    if (!match) return max;
    const num = Number(match[1]);
    return Number.isFinite(num) && num > max ? num : max;
  }, 2041);

  let next = highest + 1;
  while (existing.has(`LR-${next}`)) {
    next += 1;
  }
  return `LR-${next}`;
}

export function filterPackages(
  packages: LaundryPackage[],
  category: 'all' | PackageCategory,
): LaundryPackage[] {
  if (category === 'all') return packages;
  return packages.filter((pkg) => pkg.category === category);
}

export function filterOrders(
  orders: OrderRecord[],
  filter: 'all' | 'active' | 'completed' | 'cancelled',
  searchQuery: string,
): OrderRecord[] {
  const q = searchQuery.trim().toLowerCase();
  return orders.filter((order) => {
    if (filter === 'active' && (order.status === 'completed' || order.status === 'cancelled')) {
      return false;
    }
    if (filter === 'completed' && order.status !== 'completed') {
      return false;
    }
    if (filter === 'cancelled' && order.status !== 'cancelled') {
      return false;
    }
    if (!q) return true;
    return (
      order.code.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.phone.includes(q) ||
      order.dormAddress.toLowerCase().includes(q) ||
      order.packageName.toLowerCase().includes(q)
    );
  });
}

export function formatOrderDateShort(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function getDeliveryModeLabel(mode: DeliveryMode): string {
  if (mode === 'pickup_delivery') return 'Jemput & Antar Kos';
  if (mode === 'pickup_only') return 'Jemput Saja';
  return 'Antar ke Outlet';
}
