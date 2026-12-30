import type {
  CampusArea,
  LaundryAddOn,
  LaundryPackage,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PickupSlot,
  PromoRule,
} from '../types/laundry';

export const HERO_IMAGE_URL = '/src/assets/images/hero_student_laundry_1798601101831.jpg';

export const PACKAGE_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'kiloan', label: 'Kiloan' },
  { id: 'express', label: 'Express' },
  { id: 'satuan', label: 'Satuan' },
  { id: 'langganan', label: 'Langganan' },
] as const;

export const LAUNDRY_PACKAGES: LaundryPackage[] = [
  {
    id: 'cuci-lipat-reguler',
    name: 'Cuci Kering Lipat',
    category: 'kiloan',
    categoryLabel: 'Kiloan',
    pricePerUnit: 6000,
    unit: 'kg',
    minQty: 3,
    defaultQty: 4,
    maxQty: 25,
    turnaroundHours: 48,
    turnaroundLabel: 'Selesai 48 jam',
    shortDesc: 'Pakaian harian kuliah, kaos, celana santai, dan hoodie dicuci terpisah lalu dilipat rapi.',
    includes: [
      '1 mesin khusus untuk 1 pelanggan',
      'Deterjen cair rendah residu & pelembut',
      'Lipat rapi siap masuk lemari kos',
    ],
    imageUrl: '/src/assets/images/pkg_kiloan_fold_1798601100962.jpg',
    highlightNote: 'Paling hemat',
  },
  {
    id: 'cuci-setrika-rapi',
    name: 'Cuci Setrika Rapi',
    category: 'kiloan',
    categoryLabel: 'Kiloan',
    pricePerUnit: 8500,
    unit: 'kg',
    minQty: 3,
    defaultQty: 4,
    maxQty: 25,
    turnaroundHours: 48,
    turnaroundLabel: 'Selesai 48 jam',
    shortDesc: 'Cocok untuk kemeja kuliah, almamater ringan, dan seragam praktikum agar selalu licin bebas kusut.',
    includes: [
      'Cuci higienis & pengering suhu terkontrol',
      'Setrika uap lembut aman untuk katun',
      'Kemasan plastik bening anti lembap',
    ],
    imageUrl: '/src/assets/images/pkg_kiloan_iron_1798601101789.jpg',
    highlightNote: 'Favorit mahasiswa',
  },
  {
    id: 'same-day-12',
    name: 'Same-Day 12 Jam',
    category: 'express',
    categoryLabel: 'Express',
    pricePerUnit: 11000,
    unit: 'kg',
    minQty: 2,
    defaultQty: 3,
    maxQty: 15,
    turnaroundHours: 12,
    turnaroundLabel: 'Selesai 12 jam',
    shortDesc: 'Jemput pagi, kembali malam hari dalam kondisi wangi dan kering sempurna untuk jadwal padat.',
    includes: [
      'Prioritas antrean mesin & pengering',
      'Termasuk setrika uap & lipat rapi',
      'Update tahap cucian langsung di web',
    ],
    imageUrl: HERO_IMAGE_URL,
    imagePosition: '48% 85%',
  },
  {
    id: 'express-kilat-6',
    name: 'Express Kilat 6 Jam',
    category: 'express',
    categoryLabel: 'Express',
    pricePerUnit: 14000,
    unit: 'kg',
    minQty: 2,
    defaultQty: 2,
    maxQty: 10,
    turnaroundHours: 6,
    turnaroundLabel: 'Selesai 6 jam',
    shortDesc: 'Solusi darurat menjelang presentasi, seminar, atau wawancara kerja dengan pengantaran prioritas.',
    includes: [
      'Langsung diproses saat tiba di studio',
      'Setrika uap & hanger opsional',
      'Kurir prioritas antar balik ke kos',
    ],
    imageUrl: '/src/assets/images/pkg_express_clean_1798601101067.jpg',
    highlightNote: 'Paling cepat',
  },
  {
    id: 'satuan-bedcover-sepatu',
    name: 'Bed Cover & Sepatu',
    category: 'satuan',
    categoryLabel: 'Satuan',
    pricePerUnit: 25000,
    unit: 'item',
    minQty: 1,
    defaultQty: 2,
    maxQty: 12,
    turnaroundHours: 72,
    turnaroundLabel: 'Selesai 72 jam',
    shortDesc: 'Perawatan mendalam untuk bed cover, selimut tebal, jaket denim, bantal, maupun sneakers kanvas.',
    includes: [
      'Pembersihan noda lembut per serat',
      'Pengeringan UV anti bau apek',
      'Bungkus tas pelindung debu',
    ],
    imageUrl: '/src/assets/images/pkg_bedcover_shoes_1798601102345.jpg',
  },
  {
    id: 'langganan-bulanan-30',
    name: 'Langganan Kos 30 kg',
    category: 'langganan',
    categoryLabel: 'Langganan',
    pricePerUnit: 199000,
    unit: 'bulan',
    minQty: 1,
    defaultQty: 1,
    maxQty: 3,
    turnaroundHours: 48,
    turnaroundLabel: 'Kuota aktif 30 hari',
    shortDesc: 'Kuota 30 kg per bulan untuk cuci setrika lengkap dengan jadwal jemput rutin mingguan gratis ongkir.',
    includes: [
      'Hemat hingga Rp56.000 dibanding tarif reguler',
      '4× penjemputan & pengantaran gratis',
      'Sisa kuota bisa dibagi dengan teman sekamar',
    ],
    imageUrl: '/src/assets/images/pkg_monthly_bundle_1798601102833.jpg',
    highlightNote: 'Hemat 22%',
    freeDeliveryAlways: true,
  },
];

export const LAUNDRY_ADD_ONS: LaundryAddOn[] = [
  {
    id: 'pisah-putih',
    label: 'Pisah pakaian putih',
    description: 'Cuci terpisah untuk kemeja putih & kaos terang',
    price: 4000,
    pricingType: 'flat',
  },
  {
    id: 'hanger-kemeja',
    label: 'Hanger kemeja',
    description: 'Pengantaran kemeja digantung rapi anti kusut',
    price: 3000,
    pricingType: 'flat',
  },
  {
    id: 'anti-bakteri',
    label: 'Cairan anti-bakteri',
    description: 'Tambahan antiseptik lembut aman untuk kulit sensitif',
    price: 5000,
    pricingType: 'flat',
  },
  {
    id: 'plastik-vakum',
    label: 'Kantong vakum bed cover',
    description: 'Kedap udara & hemat tempat simpan di lemari kos',
    price: 6000,
    pricingType: 'flat',
  },
];

export const FRAGRANCE_OPTIONS = [
  'Fresh Cotton',
  'Ocean Breeze',
  'Sakura Mist',
  'Tanpa Parfum',
] as const;

export const CAMPUS_AREAS: CampusArea[] = [
  {
    id: 'area-timur',
    name: 'Area Timur · Sekitar Teknik & MIPA',
    landmarks: 'Jl. Grafika, Sendowo, Pogung Lor',
    distanceKm: 1.2,
    baseDeliveryFee: 0,
  },
  {
    id: 'area-utara',
    name: 'Area Utara · Asrama & Sekitar Hukum',
    landmarks: 'Asrama Utama, Klebengan, Karanggayam',
    distanceKm: 1.8,
    baseDeliveryFee: 0,
  },
  {
    id: 'area-barat',
    name: 'Area Barat · Sekitar FIB & Ekonomi',
    landmarks: 'Jl. Kaliurang Km 4–5, Blimbingsari',
    distanceKm: 2.6,
    baseDeliveryFee: 5000,
  },
  {
    id: 'area-selatan',
    name: 'Area Selatan · Sekitar Sagan & Gondokusuman',
    landmarks: 'Terban, Sagan, Demangan',
    distanceKm: 3.4,
    baseDeliveryFee: 8000,
  },
];

export const PICKUP_SLOTS: PickupSlot[] = [
  { id: 'slot-pagi', label: '08.00 – 10.00 WIB', endHour: 10 },
  { id: 'slot-siang', label: '11.00 – 13.00 WIB', endHour: 13 },
  { id: 'slot-sore', label: '15.00 – 17.00 WIB', endHour: 17 },
  { id: 'slot-malam', label: '18.30 – 20.30 WIB', endHour: 20 },
];

export const PROMO_RULES: Record<string, PromoRule> = {
  MABA15: {
    code: 'MABA15',
    description: 'Diskon 15% khusus mahasiswa baru',
    percentOff: 15,
    minSubtotal: 15000,
  },
  KOSHEMAT: {
    code: 'KOSHEMAT',
    description: 'Gratis ongkir + potongan Rp5.000',
    flatOff: 5000,
    freeDelivery: true,
    minSubtotal: 20000,
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: 'Bayar di tempat (COD)',
  qris: 'QRIS saat timbang',
  transfer: 'Transfer bank',
};

export const ORDER_STATUS_STEPS: { status: Exclude<OrderStatus, 'cancelled'>; label: string }[] = [
  { status: 'waiting_pickup', label: 'Menunggu Penjemputan' },
  { status: 'washing', label: 'Sedang Dicuci' },
  { status: 'ironing', label: 'Disetrika' },
  { status: 'ready_to_deliver', label: 'Siap Diantar' },
  { status: 'completed', label: 'Selesai' },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  waiting_pickup: 'Menunggu Penjemputan',
  washing: 'Sedang Dicuci',
  ironing: 'Disetrika',
  ready_to_deliver: 'Siap Diantar',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export function createUpcomingDates(baseDate = new Date()): { value: string; label: string }[] {
  const formatter = new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const relativeNames = ['Hari ini', 'Besok', 'Lusa'];
  return [0, 1, 2, 3].map((offset) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + offset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const prefix = relativeNames[offset] ? `${relativeNames[offset]} · ` : '';
    return {
      value: `${yyyy}-${mm}-${dd}`,
      label: `${prefix}${formatter.format(d)}`,
    };
  });
}

export const SEED_ORDERS: OrderRecord[] = [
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

export const STUDENT_TESTIMONIALS = [
  {
    quote:
      'Sejak pakai paket langganan bulanan, cucian mingguan tinggal taruh di depan kamar. Besoknya sudah rapi, wangi lembut, dan tidak pernah tertukar dengan penghuni kos lain.',
    name: 'Dimas Aditya',
    role: 'Teknik Elektro · Semester 6',
    dorm: 'Pogung Baru',
  },
  {
    quote:
      'Pernah butuh kemeja sidang besok pagi. Order Express 6 Jam pukul 10.00, jam 16.00 sudah diantar kembali pakai hanger dan licin banget.',
    name: 'Alya Rahmawati',
    role: 'Ilmu Komunikasi · Semester 8',
    dorm: 'Blimbingsari',
  },
  {
    quote:
      'Enaknya tarifnya jelas dari awal dan bisa cek status jemput-antar langsung tanpa bolak-balik chat admin saat lagi praktikum.',
    name: 'Fajar Nugroho',
    role: 'Farmasi · Semester 4',
    dorm: 'Asrama Utama',
  },
];
