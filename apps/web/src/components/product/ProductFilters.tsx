import type { BrandSummary } from "@repo/types";

const CONDITIONS = [
  { value: "like-new", label: "Like New" },
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

const STORAGE_OPTIONS = ["64gb", "128gb", "256gb", "512gb", "1tb"];

export function ProductFilters({
  brands,
  current,
}: {
  brands: BrandSummary[];
  current: {
    brand: string[];
    condition: string[];
    storage: string[];
    minPrice?: string;
    maxPrice?: string;
    q?: string;
    sort?: string;
  };
}) {
  return (
    <form action="/products" method="get" className="space-y-6 rounded-card border border-border bg-surface p-5">
      <div>
        <label htmlFor="q" className="text-xs font-semibold uppercase tracking-wide text-muted">
          Search
        </label>
        <input
          id="q"
          name="q"
          defaultValue={current.q}
          placeholder="iPhone 15 Pro..."
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ink focus:outline-none"
        />
      </div>

      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-wide text-muted">Brand</legend>
        <div className="mt-2 space-y-2">
          {brands.map((brand) => (
            <label key={brand.id} className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                name="brand"
                value={brand.slug}
                defaultChecked={current.brand.includes(brand.slug)}
                className="h-4 w-4 rounded border-border text-ink focus:ring-accent"
              />
              {brand.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-wide text-muted">Condition</legend>
        <div className="mt-2 space-y-2">
          {CONDITIONS.map((condition) => (
            <label key={condition.value} className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                name="condition"
                value={condition.value}
                defaultChecked={current.condition.includes(condition.value)}
                className="h-4 w-4 rounded border-border text-ink focus:ring-accent"
              />
              {condition.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-wide text-muted">Storage</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {STORAGE_OPTIONS.map((storage) => (
            <label
              key={storage}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-foreground"
            >
              <input
                type="checkbox"
                name="storage"
                value={storage}
                defaultChecked={current.storage.includes(storage)}
                className="h-3.5 w-3.5 rounded border-border text-ink focus:ring-accent"
              />
              {storage.toUpperCase()}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-wide text-muted">
          Price range (VND)
        </legend>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            name="minPrice"
            defaultValue={current.minPrice}
            placeholder="Min"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            name="maxPrice"
            defaultValue={current.maxPrice}
            placeholder="Max"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none"
          />
        </div>
      </fieldset>

      <div>
        <label htmlFor="sort" className="text-xs font-semibold uppercase tracking-wide text-muted">
          Sort by
        </label>
        <select
          id="sort"
          name="sort"
          defaultValue={current.sort ?? "newest"}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none"
        >
          <option value="newest">Newest</option>
          <option value="featured">Featured</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
      >
        Apply Filters
      </button>
    </form>
  );
}
