"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [{ href: "/", label: "Dashboard" }],
  },
  {
    label: "Catalog",
    items: [
      { href: "/products", label: "All Products" },
      { href: "/products/new", label: "Add Product" },
      { href: "/categories", label: "Categories" },
      { href: "/brands", label: "Brands" },
    ],
  },
  {
    label: "Marketing",
    items: [
      { href: "/promotions", label: "Promotions" },
      { href: "/media", label: "Media" },
    ],
  },
  {
    label: "Store",
    items: [
      { href: "/store", label: "Information" },
      { href: "/store/locations", label: "Locations" },
      { href: "/store/gallery", label: "Gallery" },
    ],
  },
  {
    label: "Administration",
    items: [{ href: "/users", label: "Users" }],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface md:block">
      <div className="flex h-16 items-center border-b border-border px-6">
        <span className="text-sm font-semibold text-ink">iPhone Showroom</span>
      </div>
      <nav className="space-y-6 px-4 py-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-2 text-xs font-semibold uppercase tracking-wide text-muted">{section.label}</p>
            <div className="mt-2 space-y-1">
              {section.items.map((item) => {
                const isActive = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-lg px-2 py-2 text-sm font-medium transition-colors ${
                      isActive ? "bg-ink text-white" : "text-foreground hover:bg-background"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
