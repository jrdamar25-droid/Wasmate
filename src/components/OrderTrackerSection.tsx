import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { ORDER_STATUS_LABELS, ORDER_STATUS_STEPS } from '../data/catalog';
import type { LiveUpdateNotice } from '../hooks/useRealtimeOrders';
import type { ConnectionState, OrderRecord, OrderStatus } from '../types/laundry';
import {
  canCancelOrder,
  filterOrders,
  formatOrderDateShort,
  formatRupiah,
  formatStatusTimestamp,
  getDeliveryModeLabel,
} from '../utils/laundry';

interface OrderTrackerSectionProps {
  orders: OrderRecord[];
  connectionState: ConnectionState;
  lastNotice: LiveUpdateNotice | null;
  syncError: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<boolean>;
  onDismissNotice: () => void;
  onClearSyncError: () => void;
}

const FILTER_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'active', label: 'Aktif' },
  { id: 'completed', label: 'Selesai' },
  { id: 'cancelled', label: 'Dibatalkan' },
] as const;

const CONNECTION_LABELS: Record<ConnectionState, { label: string; dotClass: string }> = {
  connected: { label: 'Tersambung langsung', dotClass: 'bg-[#16A34A]' },
  connecting: { label: 'Menghubungkan...', dotClass: 'bg-[#D97706]' },
  reconnecting: { label: 'Menyambung ulang...', dotClass: 'bg-[#D97706]' },
};

export function OrderTrackerSection({
  orders,
  connectionState,
  lastNotice,
  syncError,
  searchQuery,
  onSearchChange,
  onUpdateStatus,
  onDismissNotice,
  onClearSyncError,
}: OrderTrackerSectionProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [viewMode, setViewMode] = useState<'student' | 'staff'>('student');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<Set<string>>(() => new Set());
  const [staffNoteDrafts, setStaffNoteDrafts] = useState<Record<string, string>>({});
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const visibleOrders = filterOrders(orders, statusFilter, searchQuery);
  const connection = CONNECTION_LABELS[connectionState];

  const counts = {
    all: orders.length,
    active: orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled').length,
    completed: orders.filter((o) => o.status === 'completed').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  };

  const toggleHistory = (orderId: string) => {
    setExpandedHistoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  };

  const handleStaffStatusClick = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    const note = staffNoteDrafts[orderId]?.trim();
    const ok = await onUpdateStatus(orderId, nextStatus, note || undefined);
    if (ok && note) {
      setStaffNoteDrafts((prev) => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
    }
    setUpdatingOrderId(null);
  };

  return (
    <section id="lacak" className="scroll-mt-16 border-t border-[#D6E4F0] bg-[#F4F9FE] py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#3D5270]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${connection.dotClass}`}
                  aria-hidden="true"
                />
                <span>{connection.label}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Pembaruan otomatis tanpa muat ulang</span>
            </div>

            <h2 className="text-balance mt-2 text-2xl font-bold tracking-tight text-[#0A2A5E] md:text-3xl">
              Lacak status cucian real-time
            </h2>
            <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#3D5270] md:text-[15px]">
              Pantau setiap tahap dari Menunggu Penjemputan hingga Selesai. Buka di dua tab berbeda dan ubah lewat Mode Petugas untuk melihat sinkronisasi langsung.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C708A]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Cari kode pesanan, nama, atau nomor WhatsApp"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Cari kode LR-2041 atau nama..."
              className="h-11 w-full rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] pl-9 pr-3 text-sm text-[#0A2A5E] placeholder:text-[#94A8BF] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
            />
          </div>
        </div>

        {lastNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-start justify-between gap-4 rounded-xl border border-[#B8D4EE] bg-[#EBF5FE] px-4 py-3.5 text-sm text-[#0A2A5E]"
          >
            <div className="min-w-0">
              <p className="font-semibold text-[#0A2A5E]">
                Status <span className="font-mono">{lastNotice.orderCode}</span> diperbarui ke{' '}
                <span className="text-[#0B75D1]">{lastNotice.statusLabel}</span>
              </p>
              <p className="mt-0.5 text-xs text-[#3D5270]">
                {formatStatusTimestamp(lastNotice.timestamp)}
                {lastNotice.note ? ` · ${lastNotice.note}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissNotice}
              aria-label="Tutup notifikasi pembaruan status"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#0A2A5E] transition-colors hover:bg-[#DCEAF7]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {syncError && (
          <div
            role="alert"
            className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
          >
            <span>{syncError}</span>
            <button
              type="button"
              onClick={onClearSyncError}
              className="cursor-pointer underline underline-offset-2"
            >
              Tutup
            </button>
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter status pesanan"
            className="inline-flex overflow-x-auto rounded-lg bg-[#DCEAF7] p-1"
          >
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1] ${
                    active
                      ? 'bg-[#FFFFFF] text-[#0A2A5E] shadow-sm'
                      : 'text-[#3D5270] hover:text-[#0A2A5E]'
                  }`}
                >
                  {tab.label} ({counts[tab.id]})
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Pilih tampilan pelacakan"
            className="inline-flex self-start rounded-lg bg-[#DCEAF7] p-1 sm:self-auto"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'student'}
              onClick={() => setViewMode('student')}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'student'
                  ? 'bg-[#FFFFFF] text-[#0A2A5E] shadow-sm'
                  : 'text-[#3D5270] hover:text-[#0A2A5E]'
              }`}
            >
              Tampilan Mahasiswa
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'staff'}
              onClick={() => setViewMode('staff')}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'staff'
                  ? 'bg-[#FFFFFF] text-[#0A2A5E] shadow-sm'
                  : 'text-[#3D5270] hover:text-[#0A2A5E]'
              }`}
            >
              Mode Petugas
            </button>
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-[#B8D4EE] bg-[#FFFFFF] px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#0A2A5E]">Tidak ada pesanan yang cocok</p>
            <p className="mt-1 text-xs text-[#5C708A]">
              Periksa kembali kode pesanan atau reset kata kunci pencarian Anda.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="mt-4 h-9 cursor-pointer rounded-lg border border-[#B8D4EE] px-4 text-xs font-semibold text-[#0A2A5E] transition-colors hover:bg-[#EBF5FE]"
              >
                Reset pencarian
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {visibleOrders.map((order) => {
              const currentStepIdx = ORDER_STATUS_STEPS.findIndex((s) => s.status === order.status);
              const isCancelling = confirmCancelId === order.id;
              const historyExpanded = expandedHistoryIds.has(order.id);
              const historyList = order.statusHistory ?? [];
              const latestEvent =
                historyList.length > 0 ? historyList[historyList.length - 1] : null;
              const isBusy = updatingOrderId === order.id;

              return (
                <article
                  key={order.id}
                  data-testid="order-card"
                  className="rounded-xl border border-[#D6E4F0] bg-[#FFFFFF] p-5 md:p-6"
                >
                  <div className="flex flex-col gap-4 border-b border-[#EBF5FE] pb-4 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C708A]">
                        <span className="font-mono font-semibold text-[#0A2A5E]">{order.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatOrderDateShort(order.pickupDate)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getDeliveryModeLabel(order.deliveryMode)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            order.status === 'cancelled'
                              ? 'text-[#B91C1C]'
                              : order.status === 'completed'
                                ? 'text-[#16A34A]'
                                : 'text-[#0B75D1]'
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-base font-bold text-[#0A2A5E]">
                        {order.packageName} — {order.qty} {order.unit}
                      </h3>
                      <p className="mt-1 text-xs text-[#3D5270]">
                        {order.customerName} ({order.phone}) ·{' '}
                        {order.dormAddress || 'Drop-off langsung di studio'}
                      </p>
                      <p className="mt-1 text-xs text-[#5C708A]">
                        Jemput: {order.pickupSlotLabel} · Estimasi selesai:{' '}
                        {order.estimatedDeliveryLabel}
                      </p>
                    </div>

                    <div className="shrink-0 md:text-right">
                      <p className="tabular-nums text-lg font-bold text-[#0A2A5E]">
                        {formatRupiah(order.total)}
                      </p>
                      <p className="text-xs text-[#5C708A]">
                        Terakhir update: {formatStatusTimestamp(order.updatedAt)}
                      </p>
                    </div>
                  </div>

                  {order.status !== 'cancelled' && (
                    <ol
                      aria-label={`Progres pesanan ${order.code}`}
                      className="mt-6 grid grid-cols-2 gap-y-4 gap-x-2 sm:grid-cols-5 sm:gap-0"
                    >
                      {ORDER_STATUS_STEPS.map((step, index) => {
                        const completed = index < currentStepIdx || order.status === 'completed';
                        const current = index === currentStepIdx && order.status !== 'completed';
                        const stepEvent = historyList.find((item) => item.status === step.status);
                        const isLast = index === ORDER_STATUS_STEPS.length - 1;
                        const lineDone = index < currentStepIdx || order.status === 'completed';

                        return (
                          <li key={step.status} className="relative flex flex-col items-start sm:items-center sm:text-center">
                            <div className="relative flex w-full items-center sm:justify-center">
                              <span
                                aria-hidden="true"
                                className={`hidden h-0.5 flex-1 sm:block ${
                                  index === 0
                                    ? 'bg-transparent'
                                    : index <= currentStepIdx || order.status === 'completed'
                                      ? 'bg-[#16A34A]'
                                      : 'bg-[#D6E4F0]'
                                }`}
                              />

                              <span
                                className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                                  completed
                                    ? 'border-[#16A34A] bg-[#16A34A] text-white'
                                    : current
                                      ? 'border-[#0B75D1] bg-[#EBF5FE]'
                                      : 'border-[#D6E4F0] bg-[#FFFFFF]'
                                }`}
                              >
                                {completed ? (
                                  <Check className="h-4 w-4 stroke-[2.8]" aria-hidden="true" />
                                ) : current ? (
                                  <span className="h-2.5 w-2.5 rounded-full bg-[#0B75D1]" aria-hidden="true" />
                                ) : (
                                  <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
                                )}
                              </span>

                              <span
                                aria-hidden="true"
                                className={`hidden h-0.5 flex-1 sm:block ${
                                  isLast
                                    ? 'bg-transparent'
                                    : lineDone
                                      ? 'bg-[#16A34A]'
                                      : 'bg-[#D6E4F0]'
                                }`}
                              />
                            </div>

                            <p
                              className={`mt-2 text-xs leading-snug sm:px-1 ${
                                current
                                  ? 'font-bold text-[#0A2A5E]'
                                  : completed
                                    ? 'font-semibold text-[#15803D]'
                                    : 'text-[#5C708A]'
                              }`}
                            >
                              {step.label}
                            </p>
                            {stepEvent && (
                              <p className="tabular-nums mt-0.5 text-[11px] text-[#5C708A]">
                                {formatStatusTimestamp(stepEvent.timestamp)}
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}

                  {viewMode === 'staff' && order.status !== 'cancelled' && (
                    <div className="mt-5 rounded-lg border border-[#D6E4F0] bg-[#F4F9FE] p-4">
                      <p className="text-xs font-semibold text-[#0A2A5E]">
                        Perbarui status langsung untuk <span className="font-mono">{order.code}</span>
                      </p>
                      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          aria-label={`Catatan update status untuk ${order.code}`}
                          value={staffNoteDrafts[order.id] ?? ''}
                          onChange={(event) =>
                            setStaffNoteDrafts((prev) => ({
                              ...prev,
                              [order.id]: event.target.value,
                            }))
                          }
                          placeholder="Catatan singkat (mis. kurir Andi menuju kos)"
                          className="h-9 min-w-0 flex-1 rounded-lg border border-[#C3D7EA] bg-[#FFFFFF] px-3 text-xs text-[#0A2A5E] placeholder:text-[#94A8BF] focus:border-[#0B75D1] focus:outline-none focus:ring-2 focus:ring-[#0B75D1]/20"
                        />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {ORDER_STATUS_STEPS.map((step) => {
                          const isCurrent = order.status === step.status;
                          return (
                            <button
                              key={step.status}
                              type="button"
                              disabled={isBusy || isCurrent}
                              aria-label={`Ubah status ${order.code} ke ${step.label}`}
                              onClick={() => handleStaffStatusClick(order.id, step.status)}
                              className={`h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors disabled:cursor-default ${
                                isCurrent
                                  ? 'border-[#0B75D1] bg-[#0B75D1] text-white'
                                  : 'border-[#B8D4EE] bg-[#FFFFFF] text-[#0A2A5E] hover:border-[#0B75D1] hover:text-[#0B75D1]'
                              }`}
                            >
                              {step.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {historyExpanded && historyList.length > 0 && (
                    <div className="mt-4 border-t border-[#EBF5FE] pt-4">
                      <p className="text-xs font-semibold text-[#0A2A5E]">Riwayat waktu</p>
                      <ol className="mt-2.5 space-y-2">
                        {[...historyList].reverse().map((entry, idx) => (
                          <li
                            key={`${entry.status}-${entry.timestamp}-${idx}`}
                            className="flex flex-col gap-0.5 text-xs sm:flex-row sm:items-baseline sm:gap-3"
                          >
                            <span className="tabular-nums shrink-0 font-mono text-[11px] text-[#5C708A]">
                              {formatStatusTimestamp(entry.timestamp)}
                            </span>
                            <span className="font-semibold text-[#0A2A5E]">
                              {ORDER_STATUS_LABELS[entry.status]}
                            </span>
                            {entry.note && (
                              <span className="text-[#3D5270]">— {entry.note}</span>
                            )}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EBF5FE] pt-4">
                    <p className="min-w-0 text-xs text-[#5C708A]">
                      {latestEvent?.note
                        ? `Info terbaru: ${latestEvent.note}`
                        : order.courierNote
                          ? `Catatan: "${order.courierNote}"`
                          : 'Belum ada catatan tambahan.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {historyList.length > 0 && (
                        <button
                          type="button"
                          aria-expanded={historyExpanded}
                          onClick={() => toggleHistory(order.id)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#3D5270] transition-colors hover:bg-[#EBF5FE] hover:text-[#0A2A5E]"
                        >
                          {historyExpanded ? 'Tutup riwayat' : `Riwayat (${historyList.length})`}
                          {historyExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}

                      {isCancelling ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[#B91C1C]">
                            Yakin batalkan?
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              setUpdatingOrderId(order.id);
                              await onUpdateStatus(order.id, 'cancelled');
                              setUpdatingOrderId(null);
                              setConfirmCancelId(null);
                            }}
                            className="h-9 cursor-pointer rounded-lg bg-[#B91C1C] px-3 text-xs font-semibold text-white hover:bg-[#991B1B]"
                          >
                            Ya, batalkan
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="h-9 cursor-pointer rounded-lg border border-[#C3D7EA] px-3 text-xs font-medium text-[#3D5270] hover:bg-[#EBF5FE]"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        canCancelOrder(order.status) && (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(order.id)}
                            className="h-9 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2]"
                          >
                            Batalkan
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
