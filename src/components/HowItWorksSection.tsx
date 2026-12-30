import { CAMPUS_AREAS, STUDENT_TESTIMONIALS } from '../data/catalog';

const STEPS = [
  {
    number: '01.',
    title: 'Jadwalkan penjemputan dari kos',
    description:
      'Pilih paket dan slot jam yang tidak bentrok dengan kelas. Tidak perlu mengantre atau membawa keranjang berat ke outlet.',
  },
  {
    number: '02.',
    title: 'Ditimbang & dicuci terpisah',
    description:
      'Setiap kantong diberi label nama dan dicuci satu mesin per pelanggan. Berat aktual dan total tagihan dikonfirmasi sebelum dicuci.',
  },
  {
    number: '03.',
    title: 'Dilipat rapi & diantar balik',
    description:
      'Setelah disetrika uap dan dikemas rapat, kurir mengantarkannya kembali ke depan kamar kos atau resepsionis sesuai jam pilihan Anda.',
  },
];

export function HowItWorksSection() {
  return (
    <section id="cara-kerja" className="scroll-mt-16 border-t border-[#D6E4F0] bg-[#FFFFFF] py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <h2 className="text-balance text-2xl font-bold tracking-tight text-[#0A2A5E] md:text-3xl">
          Cara kerja WashMate
        </h2>

        <div className="mt-8 grid gap-8 border-t border-[#D6E4F0] pt-8 md:grid-cols-3 md:gap-10">
          {STEPS.map((step) => (
            <div key={step.number}>
              <h3 className="text-base font-bold text-[#0A2A5E]">
                <span className="tabular-nums text-[#0B75D1]">{step.number}</span>{' '}
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3D5270]">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 border-t border-[#D6E4F0] pt-12">
          <h3 className="text-lg font-bold tracking-tight text-[#0A2A5E]">
            Cerita mahasiswa pelanggan rutin
          </h3>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {STUDENT_TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col justify-between rounded-xl border border-[#D6E4F0] bg-[#F4F9FE] p-5"
              >
                <blockquote className="text-sm leading-relaxed text-[#3D5270]">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-4 border-t border-[#D6E4F0] pt-3 text-xs">
                  <p className="font-semibold text-[#0A2A5E]">{item.name}</p>
                  <p className="mt-0.5 text-[#5C708A]">
                    {item.role} · {item.dorm}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <footer className="mt-20 border-t border-[#D6E4F0] bg-[#F4F9FE] pt-12">
        <div className="mx-auto max-w-6xl px-5 pb-10 md:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="inline-flex items-center gap-2">
                <img
                  src="/assets/washmate-logo.png"
                  alt="Logo WashMate"
                  className="h-9 w-auto object-contain"
                />
                <span className="font-display text-xl font-bold tracking-tight">
                  <span className="text-[#0A2A5E]">Wash</span>
                  <span className="text-[#0093E9]">Mate</span>
                </span>
              </div>
              <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#3D5270]">
                Laundry online mahasiswa dengan penjemputan dan pengantaran harian di sekitar kawasan kampus.
              </p>
              <p className="mt-2 text-xs font-semibold text-[#0B75D1]">
                WashMate, Always by Your Side!
              </p>
              <p className="mt-3 text-xs text-[#5C708A]">
                Jam operasional: Setiap hari, 07.00 – 21.00 WIB
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold text-[#0A2A5E]">Area jangkauan jemput-antar</p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#3D5270]">
                {CAMPUS_AREAS.map((area) => (
                  <li key={area.id}>
                    {area.name} ({area.landmarks})
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold text-[#0A2A5E]">Navigasi cepat</p>
              <ul className="mt-3 space-y-2 text-xs font-medium text-[#3D5270]">
                <li>
                  <a href="#paket" className="hover:text-[#0A2A5E] hover:underline">
                    Pilihan Paket
                  </a>
                </li>
                <li>
                  <a href="#jemput" className="hover:text-[#0A2A5E] hover:underline">
                    Pesan Penjemputan
                  </a>
                </li>
                <li>
                  <a href="#lacak" className="hover:text-[#0A2A5E] hover:underline">
                    Lacak Pesanan
                  </a>
                </li>
                <li>
                  <a href="#cara-kerja" className="hover:text-[#0A2A5E] hover:underline">
                    Cara Kerja
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[#D6E4F0] pt-6 text-xs text-[#5C708A]">
            © {new Date().getFullYear()} WashMate. Status pesanan disinkronkan secara real-time melalui server.
          </div>
        </div>
      </footer>
    </section>
  );
}
