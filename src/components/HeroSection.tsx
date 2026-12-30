import {
  ArrowRight,
  Bike,
  CalendarClock,
  CreditCard,
  FileText,
  GraduationCap,
  MapPin,
  Shirt,
  Tag,
  Truck,
  Wallet,
  Zap,
} from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onBookClick: () => void;
}

const QUICK_ACTIONS = [
  { href: '#paket', label: 'Pesan Laundry', icon: Shirt },
  { href: '#jemput', label: 'Jemput & Antar', icon: Truck },
  { href: '#lacak', label: 'Lacak Pesanan', icon: FileText },
  { href: '#jemput', label: 'Pembayaran', icon: Wallet },
];

const FEATURE_TILES = [
  { icon: CalendarClock, title: 'Pesan Online dengan Mudah' },
  { icon: Bike, title: 'Layanan Antar-Jemput' },
  { icon: Tag, title: 'Harga Transparan' },
  { icon: MapPin, title: 'Lacak Pesanan Secara Real-Time' },
  { icon: Zap, title: 'Estimasi Waktu Penyelesaian' },
  { icon: CreditCard, title: 'Pembayaran Digital' },
];

export function HeroSection({ onBookClick }: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="bg-gradient-to-b from-[#FFFFFF] via-[#F4F9FE] to-[#EBF5FE]"
    >
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-10 md:px-8 md:pb-16 md:pt-14">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B75D1]">
              <GraduationCap className="h-4 w-4 shrink-0 text-[#0A2A5E]" aria-hidden="true" />
              <span>Solusi Laundry Cerdas untuk Gaya Hidup Mahasiswa</span>
            </div>

            <h1 className="text-balance mt-4 text-[clamp(2.2rem,4vw,3.3rem)] font-bold leading-[1.09] tracking-tight text-[#0A2A5E]">
              Laundry Jadi Lebih Mudah, untuk{' '}
              <span className="text-[#0B75D1]">Mahasiswa Aktif!</span>
            </h1>

            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-[#3D5270] md:text-base">
              Pilih paket kiloan, express, atau langganan bulanan. Kurir WashMate menjemput langsung dari depan kamar kos dan mengantarnya kembali dalam keadaan bersih, rapi, dan wangi.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B75D1] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#095FA9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1]"
              >
                Pesan Sekarang
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#paket"
                className="inline-flex h-12 shrink-0 items-center whitespace-nowrap text-sm font-semibold text-[#0A2A5E] underline decoration-[#9AC5E9] underline-offset-4 transition-colors hover:decoration-[#0A2A5E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1]"
              >
                Lihat pilihan paket
              </a>
            </div>

            <div
              aria-label="Pintasan layanan WashMate"
              className="mt-9 grid grid-cols-4 gap-3 border-t border-[#D6E4F0] pt-6 sm:max-w-md"
            >
              {QUICK_ACTIONS.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  className="group flex flex-col items-center gap-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F2FC] text-[#0B75D1] transition-colors group-hover:bg-[#0B75D1] group-hover:text-white">
                    <Icon className="h-5 w-5 stroke-[1.9]" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-semibold leading-tight text-[#0A2A5E]">
                    {label}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/11] w-full overflow-hidden rounded-2xl border border-[#D6E4F0] bg-[#FFFFFF] p-2 shadow-sm lg:h-full lg:min-h-[400px] lg:aspect-auto">
              <div className="h-full w-full overflow-hidden rounded-xl bg-[#E6F2FC]">
                <SafeImage
                  src={HERO_IMAGE_URL}
                  alt="Tumpukan pakaian mahasiswa yang baru dilipat rapi di studio laundry WashMate"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-12 lg:grid-cols-6 lg:gap-4">
          {FEATURE_TILES.map(({ icon: Icon, title }) => (
            <div
              key={title}
              className="flex flex-col items-center justify-center rounded-xl border border-[#D6E4F0] bg-[#FFFFFF] px-3 py-4 text-center"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF5FE] text-[#0A2A5E]">
                <Icon className="h-5 w-5 stroke-[1.9]" aria-hidden="true" />
              </span>
              <p className="mt-2.5 text-xs font-semibold leading-snug text-[#0A2A5E]">{title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
