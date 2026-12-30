import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Minus, Plus, Truck } from 'lucide-react';
import {
  CAMPUS_AREAS,
  FRAGRANCE_OPTIONS,
  LAUNDRY_ADD_ONS,
  LAUNDRY_PACKAGES,
  PAYMENT_METHOD_LABELS,
  PICKUP_SLOTS,
  createUpcomingDates,
} from '../data/catalog';
import type {
  BookingFormValues,
  DeliveryMode,
  OrderRecord,
  PaymentMethod,
  ValidationErrors,
} from '../types/laundry';
import {
  calculateOrderPricing,
  estimateDeliveryWindow,
  formatRupiah,
  getDeliveryModeLabel,
} from '../utils/laundry';

interface BookingSectionProps {
  values: BookingFormValues;
  errors: ValidationErrors;
  lastCreatedOrder: OrderRecord | null;
  onChange: <K extends keyof BookingFormValues>(field: K, value: BookingFormValues[K]) => void;
  onPackageChange: (packageId: string) => void;
  onToggleAddOn: (addOnId: string) => void;
  onSubmit: () => void;
  onDismissReceipt: () => void;
  onTrackOrder: (orderCode: string) => void;
}

const DELIVERY_MODES: { id: DeliveryMode; label: string; note: string }[] = [
  { id: 'pickup_delivery', label: 'Jemput & Antar', note: 'Kurir ambil & antar ke kos' },
  { id: 'pickup_only', label: 'Jemput Saja', note: 'Ambil sendiri saat selesai' },
  { id: 'drop_off', label: 'Drop-off Outlet', note: 'Antar langsung ke studio' },
];

export function BookingSection({
  values,
  errors,
  lastCreatedOrder,
  onChange,
  onPackageChange,
  onToggleAddOn,
  onSubmit,
  onDismissReceipt,
  onTrackOrder,
}: BookingSectionProps) {
  const [promoDraft, setPromoDraft] = useState(values.promoCodeInput);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    setPromoDraft(values.promoCodeInput);
  }, [values.promoCodeInput]);

  const upcomingDates = useMemo(() => createUpcomingDates(), []);
  const selectedPkg =
    LAUNDRY_PACKAGES.find((item) => item.id === values.packageId) ?? LAUNDRY_PACKAGES[0];

  const pricing = useMemo(
    () =>
      calculateOrderPricing({
        pkg: selectedPkg,
        qty: values.qty,
        deliveryMode: values.deliveryMode,
        areaId: values.areaId,
        selectedAddOnIds: values.selectedAddOnIds,
        promoCodeInput: values.promoCodeInput,
      }),
    [selectedPkg, values.qty, values.deliveryMode, values.areaId, values.selectedAddOnIds, values.promoCodeInput],
  );

  const estimatedDelivery = useMemo(
    () =>
      estimateDeliveryWindow({
        pickupDate: values.pickupDate,
        pickupSlotId: values.pickupSlotId,
        turnaroundHours: selectedPkg.turnaroundHours,
      }),
    [values.pickupDate, values.pickupSlotId, selectedPkg.turnaroundHours],
  );

  const handleApplyPromo = () => {
    onChange('promoCodeInput', promoDraft.trim().toUpperCase());
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <section id="jemput" className="scroll-mt-16 border-t border-[#D6E4F0] bg-[#FFFFFF] py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="max-w-2xl">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-[#0A2A5E] md:text-3xl">
            Jadwalkan penjemputan &amp; hitung biaya
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#3D5270] md:text-[15px]">
            Tentukan paket, estimasi berat cucian, serta waktu kurir datang ke kos. Total akhir tetap disesuaikan dengan timbangan digital saat cucian tiba di studio WashMate.
          </p>
        </div>

        {lastCreatedOrder && (
          <div
            role="status"
            className="mt-8 rounded-xl border border-[#B8D4EE] bg-[#EBF5FE] p-5 md:p-6"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-semibold text-[#0B75D1]">
                  Pesanan berhasil dijadwalkan
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#0A2A5E]">
                  Kode pesanan{' '}
                  <span className="font-mono tracking-tight">{lastCreatedOrder.code}</span>
                </h3>
                <p className="mt-1 text-sm text-[#3D5270]">
                  {lastCreatedOrder.packageName} ({lastCreatedOrder.qty} {lastCreatedOrder.unit}) ·{' '}
                  {getDeliveryModeLabel(lastCreatedOrder.deliveryMode)} · Estimasi selesai{' '}
                  {lastCreatedOrder.estimatedDeliveryLabel}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCopyCode(lastCreatedOrder.code)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#B8D4EE] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#0A2A5E] transition-colors hover:bg-[#DCEAF7]"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Salin kode
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onTrackOrder(lastCreatedOrder.code)}
                  className="inline-flex h-10 cursor-pointer items-center whitespace-nowrap rounded-lg bg-[#0B75D1] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#095FA9]"
                >
                  Lacak pesanan ini
                </button>
                <button
                  type="button"
                  onClick={onDismissReceipt}
                  className="inline-flex h-10 cursor-pointer items-center whitespace-nowrap px-2 text-xs font-medium text-[#3D5270] underline-offset-4 hover:text-[#0A2A5E] hover:underline"
                >
                  Pesan lagi
                </button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleFormSubmit} noValidate className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h3 className="text-base font-bold text-[#0A2A5E]">01. Jenis layanan antar</h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {DELIVERY_MODES.map((mode) => {
                  const active = values.deliveryMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onChange('deliveryMode', mode.id)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-lg border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1] ${
                        active
                          ? 'border-[#0B75D1] bg-[#EBF5FE] text-[#0A2A5E]'
                          : 'border-[#D6E4F0] bg-[#FFFFFF] text-[#3D5270] hover:border-[#8AB8E2]'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{mode.label}</span>
                      <span className="mt-0.5 block text-xs text-[#5C708A]">{mode.note}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#D6E4F0] pt-7">
              <h3 className="text-base font-bold text-[#0A2A5E]">02. Detail paket &amp; perawatan</h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <label htmlFor="booking-package" className="block text-xs font-semibold text-[#0A2A5E]">
                    Paket laundry
                  </label>
                  <select
                    id="booking-package"
                    value={values.packageId}
                    onChange={(event) => onPackageChange(event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] pl-3 pr-9 text-sm text-[#0A2A5E] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
                  >
                    {LAUNDRY_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} — {formatRupiah(pkg.pricePerUnit)}/{pkg.unit} ({pkg.turnaroundLabel})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <span className="block text-xs font-semibold text-[#0A2A5E]">
                    Estimasi ({selectedPkg.unit})
                  </span>
                  <div className="mt-1.5 flex h-11 items-center justify-between rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] px-1.5">
                    <button
                      type="button"
                      aria-label={`Kurangi jumlah ${selectedPkg.unit}`}
                      onClick={() => onChange('qty', Math.max(selectedPkg.minQty, values.qty - 1))}
                      disabled={values.qty <= selectedPkg.minQty}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#0A2A5E] transition-colors hover:bg-[#EBF5FE] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="tabular-nums text-sm font-bold text-[#0A2A5E]">
                      {values.qty} {selectedPkg.unit}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tambah jumlah ${selectedPkg.unit}`}
                      onClick={() => onChange('qty', Math.min(selectedPkg.maxQty, values.qty + 1))}
                      disabled={values.qty >= selectedPkg.maxQty}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#0A2A5E] transition-colors hover:bg-[#EBF5FE] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {errors.qty && (
                    <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{errors.qty}</p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <span className="block text-xs font-semibold text-[#0A2A5E]">Pilihan aroma pewangi</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FRAGRANCE_OPTIONS.map((aroma) => {
                    const active = values.fragrance === aroma;
                    return (
                      <button
                        key={aroma}
                        type="button"
                        onClick={() => onChange('fragrance', aroma)}
                        aria-pressed={active}
                        className={`h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1] ${
                          active
                            ? 'border-[#0B75D1] bg-[#EBF5FE] font-semibold text-[#0A2A5E]'
                            : 'border-[#D6E4F0] bg-[#FFFFFF] text-[#3D5270] hover:border-[#8AB8E2] hover:text-[#0A2A5E]'
                        }`}
                      >
                        {aroma}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <span className="block text-xs font-semibold text-[#0A2A5E]">Perawatan tambahan (opsional)</span>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  {LAUNDRY_ADD_ONS.map((addOn) => {
                    const checked = values.selectedAddOnIds.includes(addOn.id);
                    return (
                      <label
                        key={addOn.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                          checked
                            ? 'border-[#0B75D1] bg-[#EBF5FE]/70'
                            : 'border-[#D6E4F0] bg-[#FFFFFF] hover:border-[#8AB8E2]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleAddOn(addOn.id)}
                          className="mt-0.5 h-4 w-4 rounded border-[#C3D7EA] accent-[#0B75D1]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0A2A5E]">
                            <span>{addOn.label}</span>
                            <span className="tabular-nums shrink-0 text-[#0B75D1]">
                              +{formatRupiah(addOn.price)}
                            </span>
                          </span>
                          <span className="mt-0.5 block text-xs text-[#5C708A]">
                            {addOn.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-[#D6E4F0] pt-7">
              <h3 className="text-base font-bold text-[#0A2A5E]">
                03. Data mahasiswa &amp; jadwal penjemputan
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="booking-name" className="block text-xs font-semibold text-[#0A2A5E]">
                    Nama lengkap
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    value={values.customerName}
                    onChange={(event) => onChange('customerName', event.target.value)}
                    placeholder="Contoh: Bima Santoso"
                    aria-invalid={Boolean(errors.customerName)}
                    className={`mt-1.5 h-11 w-full rounded-lg border bg-[#FFFFFF] px-3 text-sm text-[#0A2A5E] placeholder:text-[#94A8BF] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20 ${
                      errors.customerName ? 'border-[#DC2626]' : 'border-[#C3D7EA] focus:border-[#0B75D1]'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-phone" className="block text-xs font-semibold text-[#0A2A5E]">
                    Nomor WhatsApp aktif
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    inputMode="tel"
                    value={values.phone}
                    onChange={(event) => onChange('phone', event.target.value)}
                    placeholder="081234567890"
                    aria-invalid={Boolean(errors.phone)}
                    className={`mt-1.5 h-11 w-full rounded-lg border bg-[#FFFFFF] px-3 text-sm text-[#0A2A5E] placeholder:text-[#94A8BF] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20 ${
                      errors.phone ? 'border-[#DC2626]' : 'border-[#C3D7EA] focus:border-[#0B75D1]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.phone}</p>
                  )}
                </div>

                {values.deliveryMode !== 'drop_off' && (
                  <>
                    <div className="sm:col-span-2">
                      <label htmlFor="booking-area" className="block text-xs font-semibold text-[#0A2A5E]">
                        Area kampus / zona kurir
                      </label>
                      <select
                        id="booking-area"
                        value={values.areaId}
                        onChange={(event) => onChange('areaId', event.target.value)}
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] pl-3 pr-9 text-sm text-[#0A2A5E] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
                      >
                        {CAMPUS_AREAS.map((area) => (
                          <option key={area.id} value={area.id}>
                            {area.name} ({area.landmarks}) —{' '}
                            {area.baseDeliveryFee === 0
                              ? 'Gratis ongkir'
                              : formatRupiah(area.baseDeliveryFee)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="booking-address" className="block text-xs font-semibold text-[#0A2A5E]">
                        Nama kos / asrama &amp; nomor kamar
                      </label>
                      <input
                        id="booking-address"
                        type="text"
                        value={values.dormAddress}
                        onChange={(event) => onChange('dormAddress', event.target.value)}
                        placeholder="Contoh: Kos Wijaya Putra Kamar 108, Jl. Kaliurang Km 5"
                        aria-invalid={Boolean(errors.dormAddress)}
                        className={`mt-1.5 h-11 w-full rounded-lg border bg-[#FFFFFF] px-3 text-sm text-[#0A2A5E] placeholder:text-[#94A8BF] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20 ${
                          errors.dormAddress
                            ? 'border-[#DC2626]'
                            : 'border-[#C3D7EA] focus:border-[#0B75D1]'
                        }`}
                      />
                      {errors.dormAddress && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                          {errors.dormAddress}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="booking-date" className="block text-xs font-semibold text-[#0A2A5E]">
                    {values.deliveryMode === 'drop_off' ? 'Tanggal antar ke outlet' : 'Tanggal penjemputan'}
                  </label>
                  <select
                    id="booking-date"
                    value={values.pickupDate}
                    onChange={(event) => onChange('pickupDate', event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] pl-3 pr-9 text-sm text-[#0A2A5E] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
                  >
                    {upcomingDates.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="booking-slot" className="block text-xs font-semibold text-[#0A2A5E]">
                    {values.deliveryMode === 'drop_off' ? 'Perkiraan jam datang' : 'Slot jam kurir'}
                  </label>
                  <select
                    id="booking-slot"
                    value={values.pickupSlotId}
                    onChange={(event) => onChange('pickupSlotId', event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] pl-3 pr-9 text-sm text-[#0A2A5E] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
                  >
                    {PICKUP_SLOTS.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-xs font-semibold text-[#0A2A5E]">
                    Metode pembayaran digital &amp; COD
                  </span>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => {
                      const active = values.paymentMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => onChange('paymentMethod', method)}
                          aria-pressed={active}
                          className={`h-10 cursor-pointer whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1] ${
                            active
                              ? 'border-[#0B75D1] bg-[#EBF5FE] font-semibold text-[#0A2A5E]'
                              : 'border-[#D6E4F0] bg-[#FFFFFF] text-[#3D5270] hover:border-[#8AB8E2]'
                          }`}
                        >
                          {PAYMENT_METHOD_LABELS[method]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="booking-note" className="block text-xs font-semibold text-[#0A2A5E]">
                    Catatan untuk kurir / pencucian (opsional)
                  </label>
                  <textarea
                    id="booking-note"
                    rows={2}
                    value={values.courierNote}
                    onChange={(event) => onChange('courierNote', event.target.value)}
                    placeholder="Mis. pagar hijau dikunci, hubungi WA saat sampai, atau ada noda kopi di kemeja putih."
                    className="mt-1.5 w-full rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#0A2A5E] placeholder:text-[#94A8BF] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
                  />
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-xl border border-[#D6E4F0] bg-[#F4F9FE] p-6">
              <h3 className="text-base font-bold text-[#0A2A5E]">Ringkasan pesanan</h3>

              <div className="mt-4 space-y-3 border-b border-[#D6E4F0] pb-4 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[#0A2A5E]">{selectedPkg.name}</p>
                    <p className="text-xs text-[#5C708A]">
                      {values.qty} {selectedPkg.unit} × {formatRupiah(selectedPkg.pricePerUnit)} ·{' '}
                      {values.fragrance}
                    </p>
                  </div>
                  <p className="tabular-nums font-semibold text-[#0A2A5E]">
                    {formatRupiah(pricing.basePrice)}
                  </p>
                </div>

                {values.selectedAddOnIds.map((id) => {
                  const addOn = LAUNDRY_ADD_ONS.find((item) => item.id === id);
                  if (!addOn) return null;
                  return (
                    <div key={id} className="flex items-center justify-between gap-4 text-xs text-[#3D5270]">
                      <span>{addOn.label}</span>
                      <span className="tabular-nums">{formatRupiah(addOn.price)}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 border-b border-[#D6E4F0] pb-4">
                <label htmlFor="booking-promo" className="block text-xs font-semibold text-[#0A2A5E]">
                  Kode promo mahasiswa
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="booking-promo"
                    type="text"
                    value={promoDraft}
                    onChange={(event) => setPromoDraft(event.target.value)}
                    placeholder="MABA15 atau KOSHEMAT"
                    className="h-10 min-w-0 flex-1 rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] px-3 font-mono text-xs uppercase text-[#0A2A5E] placeholder:font-sans placeholder:normal-case placeholder:text-[#94A8BF] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#B8D4EE] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#0A2A5E] transition-colors hover:bg-[#EBF5FE]"
                  >
                    Terapkan
                  </button>
                </div>
                {pricing.promoError && (
                  <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{pricing.promoError}</p>
                )}
                {pricing.appliedPromoCode && (
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[#0B75D1]">
                    <span>Kode {pricing.appliedPromoCode} berhasil dipakai.</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPromoDraft('');
                        onChange('promoCodeInput', '');
                      }}
                      className="cursor-pointer font-medium underline underline-offset-2"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-[#3D5270]">
                  <span>Subtotal cucian</span>
                  <span className="tabular-nums font-medium text-[#0A2A5E]">
                    {formatRupiah(pricing.subtotal)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 text-[#3D5270]">
                  <div>
                    <span>Ongkir jemput &amp; antar</span>
                    {pricing.deliveryWaivedReason && (
                      <span className="block text-xs text-[#5C708A]">
                        {pricing.deliveryWaivedReason}
                      </span>
                    )}
                  </div>
                  <span className="tabular-nums font-semibold text-[#16A34A]">
                    {pricing.deliveryFee === 0 ? 'Gratis' : (
                      <span className="text-[#0A2A5E]">{formatRupiah(pricing.deliveryFee)}</span>
                    )}
                  </span>
                </div>

                {pricing.discountAmount > 0 && (
                  <div className="flex items-center justify-between text-[#0B75D1]">
                    <span>Diskon promo ({pricing.appliedPromoCode})</span>
                    <span className="tabular-nums font-semibold">
                      −{formatRupiah(pricing.discountAmount)}
                    </span>
                  </div>
                )}

                <div className="flex items-baseline justify-between border-t border-[#C3D7EA] pt-3.5">
                  <span className="text-sm font-semibold text-[#0A2A5E]">Estimasi total</span>
                  <span className="tabular-nums font-display text-2xl font-bold text-[#0A2A5E]">
                    {formatRupiah(pricing.total)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#D6E4F0] bg-[#FFFFFF] p-3 text-xs text-[#3D5270]">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B75D1]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#0A2A5E]">Estimasi pengantaran</p>
                  <p className="mt-0.5">{estimatedDelivery}</p>
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 h-12 w-full cursor-pointer rounded-lg bg-[#0B75D1] text-sm font-semibold text-white transition-colors hover:bg-[#095FA9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1]"
              >
                Konfirmasi Penjemputan
              </button>
              <p className="mt-3 text-center text-xs text-[#5C708A]">
                Gratis ongkir otomatis untuk area terdekat, belanja ≥ Rp50.000, atau berat ≥ 5 kg.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
