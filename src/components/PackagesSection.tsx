import { LAUNDRY_PACKAGES, PACKAGE_CATEGORIES } from '../data/catalog';
import type { LaundryPackage, PackageCategory } from '../types/laundry';
import { filterPackages, formatRupiah } from '../utils/laundry';
import { SafeImage } from './SafeImage';

interface PackagesSectionProps {
  activeCategory: 'all' | PackageCategory;
  onCategoryChange: (category: 'all' | PackageCategory) => void;
  selectedPackageId: string;
  onSelectPackage: (pkg: LaundryPackage) => void;
}

export function PackagesSection({
  activeCategory,
  onCategoryChange,
  selectedPackageId,
  onSelectPackage,
}: PackagesSectionProps) {
  const visiblePackages = filterPackages(LAUNDRY_PACKAGES, activeCategory);

  return (
    <section id="paket" className="scroll-mt-16 border-t border-[#D6E4F0] bg-[#F4F9FE] py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-[#0A2A5E] md:text-3xl">
              Pilihan paket sesuai kebutuhan
            </h2>
            <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-[#3D5270] md:text-[15px]">
              Semua paket sudah termasuk deterjen lembut dan penimbangan transparan saat cucian tiba di studio WashMate.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori paket laundry"
            className="inline-flex w-full overflow-x-auto rounded-lg bg-[#DCEAF7] p-1 md:w-auto"
          >
            {PACKAGE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat.id)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1] ${
                    active
                      ? 'bg-[#FFFFFF] text-[#0A2A5E] shadow-sm'
                      : 'text-[#3D5270] hover:text-[#0A2A5E]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {visiblePackages.map((pkg) => {
            const isSelected = selectedPackageId === pkg.id;
            return (
              <article
                key={pkg.id}
                className={`flex h-full flex-col overflow-hidden rounded-xl border bg-[#FFFFFF] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected ? 'border-[#0B75D1] ring-1 ring-[#0B75D1]/20' : 'border-[#D6E4F0]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E6F2FC]">
                  <SafeImage
                    src={pkg.imageUrl}
                    alt={`Ilustrasi paket ${pkg.name}`}
                    objectPosition={pkg.imagePosition}
                    className={`h-full w-full object-cover transition-transform duration-300 ${
                      pkg.imagePosition ? 'scale-[1.35] hover:scale-[1.4]' : 'hover:scale-[1.02]'
                    }`}
                  />
                </div>

                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <div className="flex items-center gap-2 text-xs text-[#5C708A]">
                    <span className="font-semibold text-[#0A2A5E]">{pkg.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.turnaroundLabel}</span>
                    {pkg.highlightNote && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0B75D1]">{pkg.highlightNote}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 text-lg font-bold tracking-tight text-[#0A2A5E]">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3D5270]">{pkg.shortDesc}</p>

                  <ul className="mt-4 space-y-1.5 border-t border-[#EBF5FE] pt-4 text-xs text-[#3D5270]">
                    {pkg.includes.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0093E9]" aria-hidden="true" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                    <div>
                      <p className="tabular-nums text-lg font-bold text-[#0A2A5E]">
                        {formatRupiah(pkg.pricePerUnit)}
                        <span className="ml-1 text-xs font-normal text-[#5C708A]">/ {pkg.unit}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#5C708A]">
                        Minimal {pkg.minQty} {pkg.unit}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectPackage(pkg)}
                      className={`h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B75D1] ${
                        isSelected
                          ? 'bg-[#0B75D1] text-white hover:bg-[#095FA9]'
                          : 'border border-[#B8D4EE] bg-[#FFFFFF] text-[#0A2A5E] hover:border-[#0B75D1] hover:bg-[#EBF5FE]'
                      }`}
                    >
                      {isSelected ? 'Terpilih' : 'Pilih Paket'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
