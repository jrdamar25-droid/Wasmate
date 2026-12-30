import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { href: '#paket', label: 'Paket' },
  { href: '#jemput', label: 'Jemput & Antar' },
  { href: '#lacak', label: 'Lacak' },
  { href: '#cara-kerja', label: 'Cara Kerja' },
];

export function Header({ onBookClick }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D6E4F0] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 md:px-8">
        <a
          href="#beranda"
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B75D1]"
        >
          <img
            src="/assets/washmate-logo.png"
            alt="Logo WashMate"
            className="h-9 w-auto object-contain"
          />
          <span className="font-display text-xl font-bold tracking-tight">
            <span className="text-[#0A2A5E]">Wash</span>
            <span className="text-[#0093E9]">Mate</span>
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#3D5270] underline-offset-4 transition-colors hover:text-[#0A2A5E] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B75D1]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#0B75D1] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#095FA9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1] md:inline-flex"
          >
            Pesan Sekarang
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#D6E4F0] text-[#0A2A5E] transition-colors hover:bg-[#EBF5FE] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#D6E4F0] bg-[#FFFFFF] px-5 py-4 md:hidden">
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center rounded-lg px-2 text-sm font-medium text-[#3D5270] transition-colors hover:bg-[#EBF5FE] hover:text-[#0A2A5E]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
              className="mt-2 h-11 w-full cursor-pointer rounded-lg bg-[#0B75D1] text-sm font-semibold text-white transition-colors hover:bg-[#095FA9]"
            >
              Pesan Sekarang
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
