import { Search } from 'lucide-react';
import { MEDICINE_CATEGORIES } from '@/utils/constants';

/**
 * MedicineFilterBar — Category pills and search input for medicines.
 */
export default function MedicineFilterBar({
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
}) {
  return (
    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
      <div className="flex flex-wrap items-center gap-1.5">
        {MEDICINE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-neutral-900 text-white'
                  : 'border border-border bg-surface text-neutral-600 hover:bg-sage-50 hover:text-sage-700'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="relative w-full lg:w-64">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari obat..."
          className="w-full rounded-xl border border-border bg-surface py-2 pl-10 pr-4 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
        />
      </div>
    </div>
  );
}
