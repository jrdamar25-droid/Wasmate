import { useCallback, useEffect, useRef, useState } from 'react';
import { ORDER_STATUS_LABELS, SEED_ORDERS } from '../data/catalog';
import type { ConnectionState, OrderRecord, OrderStatus } from '../types/laundry';
import { applyOrderUpdate, upsertOrderRecord } from '../utils/laundry';

export interface LiveUpdateNotice {
  id: string;
  orderCode: string;
  status: OrderStatus;
  statusLabel: string;
  timestamp: string;
  note?: string;
}

export function useRealtimeOrders() {
  const [orders, setOrders] = useState<OrderRecord[]>(SEED_ORDERS);
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [lastNotice, setLastNotice] = useState<LiveUpdateNotice | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const localMutationIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let source: EventSource | null = null;
    let reconnectTimer: number | null = null;
    let disposed = false;

    const connect = () => {
      if (disposed) return;
      source = new EventSource('/api/orders/stream');

      source.addEventListener('open', () => {
        if (disposed) return;
        setConnectionState('connected');
        setSyncError(null);
      });

      source.addEventListener('orders:init', (event: MessageEvent<string>) => {
        if (disposed) return;
        try {
          const data = JSON.parse(event.data) as { orders?: OrderRecord[] };
          if (Array.isArray(data.orders)) {
            setOrders(data.orders);
            setConnectionState('connected');
          }
        } catch {
          // Ignore malformed event payload
        }
      });

      source.addEventListener('order:created', (event: MessageEvent<string>) => {
        if (disposed) return;
        try {
          const data = JSON.parse(event.data) as { order?: OrderRecord };
          if (!data.order) return;
          const incoming = data.order;
          setOrders((prev) => upsertOrderRecord(prev, incoming));
          if (!localMutationIdsRef.current.has(incoming.id)) {
            setLastNotice({
              id: `${incoming.id}-${incoming.updatedAt}`,
              orderCode: incoming.code,
              status: incoming.status,
              statusLabel: ORDER_STATUS_LABELS[incoming.status],
              timestamp: incoming.updatedAt,
              note: 'Pesanan baru masuk antrean penjemputan.',
            });
          } else {
            localMutationIdsRef.current.delete(incoming.id);
          }
        } catch {
          // Ignore malformed event payload
        }
      });

      source.addEventListener('order:updated', (event: MessageEvent<string>) => {
        if (disposed) return;
        try {
          const data = JSON.parse(event.data) as { order?: OrderRecord };
          if (!data.order) return;
          const incoming = data.order;
          const mutationKey = `${incoming.id}:${incoming.status}`;
          const isLocal = localMutationIdsRef.current.has(mutationKey);

          setOrders((prev) => {
            const { orders: nextOrders } = applyOrderUpdate(prev, incoming);
            return nextOrders;
          });

          const latestHistory =
            incoming.statusHistory && incoming.statusHistory.length > 0
              ? incoming.statusHistory[incoming.statusHistory.length - 1]
              : undefined;

          setLastNotice({
            id: `${incoming.id}-${incoming.updatedAt}`,
            orderCode: incoming.code,
            status: incoming.status,
            statusLabel: ORDER_STATUS_LABELS[incoming.status],
            timestamp: incoming.updatedAt,
            note: latestHistory?.note,
          });

          if (isLocal) {
            localMutationIdsRef.current.delete(mutationKey);
          }
        } catch {
          // Ignore malformed event payload
        }
      });

      source.addEventListener('error', () => {
        if (disposed) return;
        setConnectionState('reconnecting');
        source?.close();
        if (reconnectTimer === null) {
          reconnectTimer = window.setTimeout(() => {
            reconnectTimer = null;
            connect();
          }, 2500);
        }
      });
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      source?.close();
    };
  }, []);

  const createOrder = useCallback(
    async (draftOrder: OrderRecord): Promise<OrderRecord | null> => {
      setSyncError(null);
      localMutationIdsRef.current.add(draftOrder.id);

      try {
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(draftOrder),
        });
        const data = (await response.json()) as { order?: OrderRecord; error?: string };
        if (!response.ok || !data.order) {
          localMutationIdsRef.current.delete(draftOrder.id);
          setSyncError(data.error ?? 'Gagal menyimpan pesanan ke server.');
          return null;
        }
        const created = data.order;
        setOrders((prev) => upsertOrderRecord(prev, created));
        return created;
      } catch {
        localMutationIdsRef.current.delete(draftOrder.id);
        setSyncError('Koneksi ke server terputus. Coba ulangi beberapa saat lagi.');
        return null;
      }
    },
    [],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, note?: string): Promise<boolean> => {
      setSyncError(null);
      const mutationKey = `${orderId}:${status}`;
      localMutationIdsRef.current.add(mutationKey);

      let snapshot: OrderRecord[] = [];
      const optimisticTime = new Date().toISOString();

      setOrders((prev) => {
        snapshot = prev;
        return prev.map((order) => {
          if (order.id !== orderId) return order;
          return {
            ...order,
            status,
            updatedAt: optimisticTime,
            statusHistory: [
              ...(order.statusHistory ?? []),
              {
                status,
                timestamp: optimisticTime,
                note: note?.trim() || undefined,
              },
            ],
          };
        });
      });

      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, note }),
        });
        const data = (await response.json()) as { order?: OrderRecord; error?: string };
        if (!response.ok || !data.order) {
          localMutationIdsRef.current.delete(mutationKey);
          setOrders(snapshot);
          setSyncError(data.error ?? 'Gagal memperbarui status cucian.');
          return false;
        }
        const authoritative = data.order;
        setOrders((prev) => applyOrderUpdate(prev, authoritative).orders);
        return true;
      } catch {
        localMutationIdsRef.current.delete(mutationKey);
        setOrders(snapshot);
        setSyncError('Tidak dapat terhubung ke server untuk memperbarui status.');
        return false;
      }
    },
    [],
  );

  const dismissNotice = useCallback(() => {
    setLastNotice(null);
  }, []);

  const clearSyncError = useCallback(() => {
    setSyncError(null);
  }, []);

  return {
    orders,
    connectionState,
    lastNotice,
    syncError,
    createOrder,
    updateOrderStatus,
    dismissNotice,
    clearSyncError,
  };
}
