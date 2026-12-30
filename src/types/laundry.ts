export type PackageCategory = 'kiloan' | 'express' | 'satuan' | 'langganan';

export type DeliveryMode = 'pickup_delivery' | 'pickup_only' | 'drop_off';

export type OrderStatus =
  | 'waiting_pickup'
  | 'washing'
  | 'ironing'
  | 'ready_to_deliver'
  | 'completed'
  | 'cancelled';

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export type ConnectionState = 'connecting' | 'connected' | 'reconnecting';

export type PaymentMethod = 'cod' | 'qris' | 'transfer';

export interface LaundryPackage {
  id: string;
  name: string;
  category: PackageCategory;
  categoryLabel: string;
  pricePerUnit: number;
  unit: 'kg' | 'item' | 'bulan';
  minQty: number;
  defaultQty: number;
  maxQty: number;
  turnaroundHours: number;
  turnaroundLabel: string;
  shortDesc: string;
  includes: string[];
  imageUrl: string;
  imagePosition?: string;
  highlightNote?: string;
  freeDeliveryAlways?: boolean;
}

export interface LaundryAddOn {
  id: string;
  label: string;
  description: string;
  price: number;
  pricingType: 'flat' | 'per_unit';
}

export interface CampusArea {
  id: string;
  name: string;
  landmarks: string;
  distanceKm: number;
  baseDeliveryFee: number;
}

export interface PickupSlot {
  id: string;
  label: string;
  endHour: number;
}

export interface PromoRule {
  code: string;
  description: string;
  percentOff?: number;
  flatOff?: number;
  freeDelivery?: boolean;
  minSubtotal?: number;
}

export interface BookingFormValues {
  packageId: string;
  qty: number;
  deliveryMode: DeliveryMode;
  fragrance: string;
  selectedAddOnIds: string[];
  customerName: string;
  phone: string;
  dormAddress: string;
  areaId: string;
  pickupDate: string;
  pickupSlotId: string;
  paymentMethod: PaymentMethod;
  courierNote: string;
  promoCodeInput: string;
}

export interface PricingBreakdown {
  basePrice: number;
  addOnsTotal: number;
  subtotal: number;
  rawDeliveryFee: number;
  deliveryFee: number;
  deliveryWaivedReason: string | null;
  discountAmount: number;
  appliedPromoCode: string | null;
  promoError: string | null;
  total: number;
}

export interface OrderRecord {
  id: string;
  code: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  packageId: string;
  packageName: string;
  unit: 'kg' | 'item' | 'bulan';
  qty: number;
  deliveryMode: DeliveryMode;
  fragrance: string;
  addOnLabels: string[];
  customerName: string;
  phone: string;
  dormAddress: string;
  areaName: string;
  pickupDate: string;
  pickupSlotLabel: string;
  estimatedDeliveryLabel: string;
  paymentMethod: PaymentMethod;
  courierNote: string;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  appliedPromoCode: string | null;
  total: number;
  statusHistory: OrderStatusEvent[];
}

export type ValidationErrors = Partial<Record<keyof BookingFormValues, string>>;
