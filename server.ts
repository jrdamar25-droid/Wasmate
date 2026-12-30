import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

type OrderStatus =
  | 'waiting_pickup'
  | 'washing'
  | 'ironing'
  | 'ready_to_deliver'
  | 'completed'
  | 'cancelled';

interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

interface OrderRecord {
  id: string;
  code: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  packageId: string;
  packageName: string;
  unit: 'kg' | 'item' | 'bulan';
  qty: number;
  deliveryMode: 'pickup_delivery' | 'pickup_only' | 'drop_off';
  fragrance: string;
  addOnLabels: string[];
  customerName: string;
  phone: string;
  dormAddress: string;
  areaName: string;
  pickupDate: string;
  pickupSlotLabel: string;
  estimatedDeliveryLabel: string;
  paymentMethod: 'cod' | 'qris' | 'transfer';
  courierNote: string;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  appliedPromoCode: string | null;
  total: number;
  statusHistory: OrderStatusEvent[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'orders.json');

const SEED_ORDERS: OrderRecord[] = [
  {
    id: 'seed-1',
    code: 'LR-2041',
    createdAt: '2026-12-29T08:15:00.000Z',
    updatedAt: '2026-12-29T10:30:00.000Z',
    status: 'washing',
    packageId: 'cuci-setrika-rapi',
    packageName: 'Cuci Setrika Rapi',
    unit: 'kg',
    qty: 5,
    deliveryMode: 'pickup_delivery',
    fragrance: 'Fresh Cotton',
    addOnLabels: ['Pisah pakaian putih'],
    customerName: 'Nadia Pramudita',
    phone: '081234567812',
    dormAddress: 'Kos Melati Indah Kamar 204, Pogung Lor',
    areaName: 'Area Timur · Sekitar Teknik & MIPA',
    pickupDate: '2026-12-29',
    pickupSlotLabel: '08.00 – 10.00 WIB',
    estimatedDeliveryLabel: 'Kamis, 31 Des · 10.00 WIB',
    paymentMethod: 'qris',
    courierNote: 'Titip di meja lobi jika sedang kelas.',
    subtotal: 46500,
    deliveryFee: 0,
    discountAmount: 0,
    appliedPromoCode: null,
    total: 46500,
    statusHistory: [
      {
        status: 'waiting_pickup',
        timestamp: '2026-12-29T08:15:00.000Z',
        note: 'Pesanan diterima dan masuk jadwal kurir pagi.',
      },
      {
        status: 'washing',
        timestamp: '2026-12-29T10:30:00.000Z',
        note: 'Berat terverifikasi 5 kg, dicuci terpisah di mesin #03.',
      },
    ],
  },
  {
    id: 'seed-2',
    code: 'LR-2038',
    createdAt: '2026-12-28T08:10:00.000Z',
    updatedAt: '2026-12-28T20:05:00.000Z',
    status: 'ready_to_deliver',
    packageId: 'same-day-12',
    packageName: 'Same-Day 12 Jam',
    unit: 'kg',
    qty: 3,
    deliveryMode: 'pickup_delivery',
    fragrance: 'Ocean Breeze',
    addOnLabels: ['Hanger kemeja'],
    customerName: 'Raka Mahendra',
    phone: '085712349901',
    dormAddress: 'Asrama Mahasiswa Gedung B Lt. 3 No. 12',
    areaName: 'Area Utara · Asrama & Sekitar Hukum',
    pickupDate: '2026-12-28',
    pickupSlotLabel: '08.00 – 10.00 WIB',
    estimatedDeliveryLabel: 'Senin, 28 Des · 22.00 WIB',
    paymentMethod: 'cod',
    courierNote: 'Hubungi lewat WhatsApp saat sampai gerbang.',
    subtotal: 36000,
    deliveryFee: 0,
    discountAmount: 5000,
    appliedPromoCode: 'KOSHEMAT',
    total: 31000,
    statusHistory: [
      {
        status: 'waiting_pickup',
        timestamp: '2026-12-28T08:10:00.000Z',
        note: 'Menunggu kurir menjemput di lobi Gedung B.',
      },
      {
        status: 'washing',
        timestamp: '2026-12-28T11:20:00.000Z',
        note: 'Proses cuci express prioritas dimulai.',
      },
      {
        status: 'ironing',
        timestamp: '2026-12-28T17:45:00.000Z',
        note: 'Setrika uap & pemasangan hanger kemeja.',
      },
      {
        status: 'ready_to_deliver',
        timestamp: '2026-12-28T20:05:00.000Z',
        note: 'Dikemas rapi, menunggu giliran pengantaran kurir.',
      },
    ],
  },
  {
    id: 'seed-3',
    code: 'LR-2029',
    createdAt: '2026-12-25T15:20:00.000Z',
    updatedAt: '2026-12-27T14:40:00.000Z',
    status: 'completed',
    packageId: 'satuan-bedcover-sepatu',
    packageName: 'Bed Cover & Sepatu',
    unit: 'item',
    qty: 2,
    deliveryMode: 'pickup_delivery',
    fragrance: 'Tanpa Parfum',
    addOnLabels: ['Kantong vakum bed cover'],
    customerName: 'Salma Khairunnisa',
    phone: '082199887766',
    dormAddress: 'Kos Cemara Putri No. 14, Blimbingsari',
    areaName: 'Area Barat · Sekitar FIB & Ekonomi',
    pickupDate: '2026-12-25',
    pickupSlotLabel: '15.00 – 17.00 WIB',
    estimatedDeliveryLabel: 'Minggu, 27 Des · 17.00 WIB',
    paymentMethod: 'transfer',
    courierNote: 'Sneakers putih ukuran 38 dibungkus terpisah.',
    subtotal: 56000,
    deliveryFee: 0,
    discountAmount: 0,
    appliedPromoCode: null,
    total: 56000,
    statusHistory: [
      {
        status: 'waiting_pickup',
        timestamp: '2026-12-25T15:20:00.000Z',
        note: 'Penjemputan dijadwalkan di Kos Cemara Putri.',
      },
      {
        status: 'washing',
        timestamp: '2026-12-25T18:10:00.000Z',
        note: 'Pencucian khusus bed cover & sneakers putih.',
      },
      {
        status: 'ironing',
        timestamp: '2026-12-26T16:00:00.000Z',
        note: 'Pengeringan UV selesai & perapian akhir.',
      },
      {
        status: 'ready_to_deliver',
        timestamp: '2026-12-27T11:30:00.000Z',
        note: 'Disimpan dalam kantong vakum siap antar.',
      },
      {
        status: 'completed',
        timestamp: '2026-12-27T14:40:00.000Z',
        note: 'Diterima langsung oleh pelanggan.',
      },
    ],
  },
];

const DEFAULT_STATUS_NOTES: Record<OrderStatus, string> = {
  waiting_pickup: 'Pesanan masuk antrean penjemputan kurir.',
  washing: 'Cucian tiba di studio dan mulai proses pencucian terpisah.',
  ironing: 'Pencucian selesai, pakaian sedang disetrika uap.',
  ready_to_deliver: 'Pakaian sudah dikemas rapi dan siap diantar ke kos.',
  completed: 'Pesanan telah diterima oleh pelanggan.',
  cancelled: 'Pesanan dibatalkan sebelum penjemputan.',
};

function isValidOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === 'waiting_pickup' ||
    value === 'washing' ||
    value === 'ironing' ||
    value === 'ready_to_deliver' ||
    value === 'completed' ||
    value === 'cancelled'
  );
}

function generateOrderCode(existingOrders: OrderRecord[]): string {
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

function loadOrdersFromDisk(): OrderRecord[] {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_ORDERS, null, 2), 'utf-8');
      return structuredClone(SEED_ORDERS);
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as OrderRecord[];
    }
    return structuredClone(SEED_ORDERS);
  } catch {
    return structuredClone(SEED_ORDERS);
  }
}

function saveOrdersToDisk(records: OrderRecord[]): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to persist orders.json:', error);
  }
}

let orders: OrderRecord[] = loadOrdersFromDisk();

interface SseClient {
  id: number;
  res: express.Response;
}

const sseClients = new Set<SseClient>();
let nextClientId = 1;

function broadcastEvent(eventName: string, payload: unknown): void {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.res.write(frame);
    } catch {
      sseClients.delete(client);
    }
  }
}

const app = express();
app.use(express.json({ limit: '100kb' }));

app.get('/api/orders', (_req, res) => {
  res.json({ orders });
});

app.get('/api/orders/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const client: SseClient = { id: nextClientId++, res };
  sseClients.add(client);

  res.write(`event: orders:init\ndata: ${JSON.stringify({ orders })}\n\n`);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(client);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(client);
  });
});

app.post('/api/orders', (req, res) => {
  const body = req.body as Partial<OrderRecord> | undefined;
  if (
    !body ||
    typeof body.customerName !== 'string' ||
    body.customerName.trim().length < 2 ||
    typeof body.phone !== 'string' ||
    body.phone.trim().length < 8 ||
    typeof body.packageName !== 'string' ||
    typeof body.qty !== 'number' ||
    !Number.isFinite(body.qty) ||
    body.qty <= 0
  ) {
    res.status(400).json({ error: 'Data pesanan belum lengkap atau tidak valid.' });
    return;
  }

  const nowIso = new Date().toISOString();
  const id = typeof body.id === 'string' && body.id.length > 0 ? body.id : `order-${Date.now()}`;

  const existing = orders.find((item) => item.id === id);
  if (existing) {
    res.status(200).json({ order: existing });
    return;
  }

  const record: OrderRecord = {
    id,
    code: generateOrderCode(orders),
    createdAt: nowIso,
    updatedAt: nowIso,
    status: 'waiting_pickup',
    packageId: String(body.packageId ?? ''),
    packageName: body.packageName.trim(),
    unit: body.unit === 'item' || body.unit === 'bulan' ? body.unit : 'kg',
    qty: Math.round(body.qty),
    deliveryMode:
      body.deliveryMode === 'pickup_only' || body.deliveryMode === 'drop_off'
        ? body.deliveryMode
        : 'pickup_delivery',
    fragrance: typeof body.fragrance === 'string' ? body.fragrance : 'Fresh Cotton',
    addOnLabels: Array.isArray(body.addOnLabels)
      ? body.addOnLabels.filter((x): x is string => typeof x === 'string')
      : [],
    customerName: body.customerName.trim().slice(0, 120),
    phone: body.phone.trim().slice(0, 32),
    dormAddress: typeof body.dormAddress === 'string' ? body.dormAddress.trim().slice(0, 240) : '',
    areaName: typeof body.areaName === 'string' ? body.areaName.trim().slice(0, 120) : '',
    pickupDate: typeof body.pickupDate === 'string' ? body.pickupDate : '',
    pickupSlotLabel: typeof body.pickupSlotLabel === 'string' ? body.pickupSlotLabel : '',
    estimatedDeliveryLabel:
      typeof body.estimatedDeliveryLabel === 'string' ? body.estimatedDeliveryLabel : '',
    paymentMethod:
      body.paymentMethod === 'cod' || body.paymentMethod === 'transfer'
        ? body.paymentMethod
        : 'qris',
    courierNote: typeof body.courierNote === 'string' ? body.courierNote.trim().slice(0, 300) : '',
    subtotal: Number.isFinite(body.subtotal) ? Math.max(0, Number(body.subtotal)) : 0,
    deliveryFee: Number.isFinite(body.deliveryFee) ? Math.max(0, Number(body.deliveryFee)) : 0,
    discountAmount: Number.isFinite(body.discountAmount)
      ? Math.max(0, Number(body.discountAmount))
      : 0,
    appliedPromoCode: typeof body.appliedPromoCode === 'string' ? body.appliedPromoCode : null,
    total: Number.isFinite(body.total) ? Math.max(0, Number(body.total)) : 0,
    statusHistory: [
      {
        status: 'waiting_pickup',
        timestamp: nowIso,
        note: DEFAULT_STATUS_NOTES.waiting_pickup,
      },
    ],
  };

  orders = [record, ...orders];
  saveOrdersToDisk(orders);
  broadcastEvent('order:created', { order: record });
  res.status(201).json({ order: record });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const body = req.body as { status?: unknown; note?: unknown } | undefined;

  if (!body || !isValidOrderStatus(body.status)) {
    res.status(400).json({ error: 'Status pesanan tidak valid.' });
    return;
  }

  const targetIndex = orders.findIndex((order) => order.id === id);
  if (targetIndex === -1) {
    res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    return;
  }

  const current = orders[targetIndex];
  const nextStatus = body.status;

  if (nextStatus === 'cancelled' && current.status !== 'waiting_pickup') {
    res.status(409).json({
      error: 'Pesanan hanya bisa dibatalkan selama masih Menunggu Penjemputan.',
    });
    return;
  }

  if (current.status === 'cancelled' && nextStatus !== 'cancelled') {
    res.status(409).json({
      error: 'Pesanan yang sudah dibatalkan tidak dapat diubah kembali.',
    });
    return;
  }

  const noteText =
    typeof body.note === 'string' && body.note.trim().length > 0
      ? body.note.trim().slice(0, 240)
      : DEFAULT_STATUS_NOTES[nextStatus];

  const nowIso = new Date().toISOString();
  const updated: OrderRecord = {
    ...current,
    status: nextStatus,
    updatedAt: nowIso,
    statusHistory: [
      ...(Array.isArray(current.statusHistory) ? current.statusHistory : []),
      {
        status: nextStatus,
        timestamp: nowIso,
        note: noteText,
      },
    ],
  };

  const nextOrders = [...orders];
  nextOrders[targetIndex] = updated;
  orders = nextOrders;
  saveOrdersToDisk(orders);
  broadcastEvent('order:updated', { order: updated });
  res.json({ order: updated });
});

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WashMate server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
