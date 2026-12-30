/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BookingSection } from './components/BookingSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { OrderTrackerSection } from './components/OrderTrackerSection';
import { PackagesSection } from './components/PackagesSection';
import {
  CAMPUS_AREAS,
  FRAGRANCE_OPTIONS,
  LAUNDRY_ADD_ONS,
  LAUNDRY_PACKAGES,
  PICKUP_SLOTS,
  createUpcomingDates,
} from './data/catalog';
import { useRealtimeOrders } from './hooks/useRealtimeOrders';
import type {
  BookingFormValues,
  LaundryPackage,
  OrderRecord,
  PackageCategory,
  ValidationErrors,
} from './types/laundry';
import {
  calculateOrderPricing,
  estimateDeliveryWindow,
  generateOrderCode,
  validateOrderForm,
} from './utils/laundry';

function createInitialFormValues(): BookingFormValues {
  const defaultPkg = LAUNDRY_PACKAGES[1]; // Cuci Setrika Rapi
  const dates = createUpcomingDates();
  return {
    packageId: defaultPkg.id,
    qty: defaultPkg.defaultQty,
    deliveryMode: 'pickup_delivery',
    fragrance: FRAGRANCE_OPTIONS[0],
    selectedAddOnIds: [],
    customerName: '',
    phone: '',
    dormAddress: '',
    areaId: CAMPUS_AREAS[0].id,
    pickupDate: dates[0].value,
    pickupSlotId: PICKUP_SLOTS[0].id,
    paymentMethod: 'qris',
    courierNote: '',
    promoCodeInput: '',
  };
}

export default function App() {
  const {
    orders,
    connectionState,
    lastNotice,
    syncError,
    createOrder,
    updateOrderStatus,
    dismissNotice,
    clearSyncError,
  } = useRealtimeOrders();

  const [activeCategory, setActiveCategory] = useState<'all' | PackageCategory>('all');
  const [formValues, setFormValues] = useState<BookingFormValues>(() => createInitialFormValues());
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});
  const [lastCreatedOrder, setLastCreatedOrder] = useState<OrderRecord | null>(null);
  const [trackerSearch, setTrackerSearch] = useState('');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFieldChange = <K extends keyof BookingFormValues>(
    field: K,
    value: BookingFormValues[K],
  ) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePackageChange = (packageId: string) => {
    const pkg = LAUNDRY_PACKAGES.find((item) => item.id === packageId);
    if (!pkg) return;
    setFormValues((prev) => ({
      ...prev,
      packageId: pkg.id,
      qty: Math.max(pkg.minQty, Math.min(pkg.maxQty, pkg.defaultQty)),
    }));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.packageId;
      delete next.qty;
      return next;
    });
  };

  const handleSelectPackageCard = (pkg: LaundryPackage) => {
    handlePackageChange(pkg.id);
    setLastCreatedOrder(null);
    scrollToSection('jemput');
  };

  const handleToggleAddOn = (addOnId: string) => {
    setFormValues((prev) => {
      const exists = prev.selectedAddOnIds.includes(addOnId);
      return {
        ...prev,
        selectedAddOnIds: exists
          ? prev.selectedAddOnIds.filter((id) => id !== addOnId)
          : [...prev.selectedAddOnIds, addOnId],
      };
    });
  };

  const handleSubmitOrder = async () => {
    const validationErrors = validateOrderForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      const fieldIdMap: Record<string, string> = {
        customerName: 'booking-name',
        phone: 'booking-phone',
        dormAddress: 'booking-address',
        pickupDate: 'booking-date',
        pickupSlotId: 'booking-slot',
        packageId: 'booking-package',
      };
      const targetId = fieldIdMap[firstKey];
      if (targetId) {
        document.getElementById(targetId)?.focus();
      }
      return;
    }

    const pkg =
      LAUNDRY_PACKAGES.find((item) => item.id === formValues.packageId) ?? LAUNDRY_PACKAGES[0];
    const area = CAMPUS_AREAS.find((item) => item.id === formValues.areaId) ?? CAMPUS_AREAS[0];
    const slot = PICKUP_SLOTS.find((item) => item.id === formValues.pickupSlotId) ?? PICKUP_SLOTS[0];
    const pricing = calculateOrderPricing({
      pkg,
      qty: formValues.qty,
      deliveryMode: formValues.deliveryMode,
      areaId: formValues.areaId,
      selectedAddOnIds: formValues.selectedAddOnIds,
      promoCodeInput: formValues.promoCodeInput,
    });

    const nowIso = new Date().toISOString();
    const draftOrder: OrderRecord = {
      id: `order-${Date.now()}`,
      code: generateOrderCode(orders),
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'waiting_pickup',
      packageId: pkg.id,
      packageName: pkg.name,
      unit: pkg.unit,
      qty: formValues.qty,
      deliveryMode: formValues.deliveryMode,
      fragrance: formValues.fragrance,
      addOnLabels: formValues.selectedAddOnIds
        .map((id) => LAUNDRY_ADD_ONS.find((item) => item.id === id)?.label)
        .filter((label): label is string => Boolean(label)),
      customerName: formValues.customerName.trim(),
      phone: formValues.phone.trim(),
      dormAddress: formValues.deliveryMode === 'drop_off' ? '' : formValues.dormAddress.trim(),
      areaName: formValues.deliveryMode === 'drop_off' ? 'Outlet WashMate' : area.name,
      pickupDate: formValues.pickupDate,
      pickupSlotLabel: slot.label,
      estimatedDeliveryLabel: estimateDeliveryWindow({
        pickupDate: formValues.pickupDate,
        pickupSlotId: formValues.pickupSlotId,
        turnaroundHours: pkg.turnaroundHours,
      }),
      paymentMethod: formValues.paymentMethod,
      courierNote: formValues.courierNote.trim(),
      subtotal: pricing.subtotal,
      deliveryFee: pricing.deliveryFee,
      discountAmount: pricing.discountAmount,
      appliedPromoCode: pricing.appliedPromoCode,
      total: pricing.total,
      statusHistory: [
        {
          status: 'waiting_pickup',
          timestamp: nowIso,
          note: 'Pesanan masuk antrean penjemputan kurir.',
        },
      ],
    };

    const created = await createOrder(draftOrder);
    if (!created) return;

    setLastCreatedOrder(created);
    setFormErrors({});
    setFormValues((prev) => ({
      ...prev,
      courierNote: '',
      selectedAddOnIds: [],
    }));
    scrollToSection('jemput');
  };

  const handleTrackSpecificOrder = (orderCode: string) => {
    setTrackerSearch(orderCode);
    scrollToSection('lacak');
  };

  return (
    <div className="min-h-screen bg-[#F4F9FE] text-[#0A2A5E]">
      <Header onBookClick={() => scrollToSection('jemput')} />

      <main>
        <HeroSection onBookClick={() => scrollToSection('jemput')} />
        <PackagesSection
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          selectedPackageId={formValues.packageId}
          onSelectPackage={handleSelectPackageCard}
        />
        <BookingSection
          values={formValues}
          errors={formErrors}
          lastCreatedOrder={lastCreatedOrder}
          onChange={handleFieldChange}
          onPackageChange={handlePackageChange}
          onToggleAddOn={handleToggleAddOn}
          onSubmit={handleSubmitOrder}
          onDismissReceipt={() => setLastCreatedOrder(null)}
          onTrackOrder={handleTrackSpecificOrder}
        />
        <OrderTrackerSection
          orders={orders}
          connectionState={connectionState}
          lastNotice={lastNotice}
          syncError={syncError}
          searchQuery={trackerSearch}
          onSearchChange={setTrackerSearch}
          onUpdateStatus={updateOrderStatus}
          onDismissNotice={dismissNotice}
          onClearSyncError={clearSyncError}
        />
        <HowItWorksSection />
      </main>
    </div>
  );
}
