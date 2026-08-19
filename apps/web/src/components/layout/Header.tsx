"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SITE_NAME } from "@/lib/site";

const NAV_LINKS = [
  { href: "/products", label: "Shop iPhones" },
  { href: "/promotions", label: "Promotions" },
  { href: "/store", label: "Visit Store" },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="text-lg font-semibold tracking-tight text-ink">
          {SITE_NAME}
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-ink ${
                pathname?.startsWith(link.href) ? "text-ink" : "text-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <a
            href="tel:+84900000000"
            className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-black"
          >
            Call Now
          </a>
        </nav>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border md:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className="sr-only">Menu</span>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            {isMenuOpen ? (
              <path d="M2 2L16 16M16 2L2 16" stroke="currentColor" strokeWidth="1.5" />
            ) : (
              <path d="M1 4H17M1 9H17M1 14H17" stroke="currentColor" strokeWidth="1.5" />
            )}
          </svg>
        </button>
      </div>

      {isMenuOpen ? (
        <nav className="border-t border-border bg-surface md:hidden">
          <div className="container-page flex flex-col py-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="border-b border-border py-3 text-sm font-medium text-foreground last:border-none"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <a
              href="tel:+84900000000"
              className="my-3 rounded-full bg-ink px-5 py-3 text-center text-sm font-medium text-white"
            >
              Call Now
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
