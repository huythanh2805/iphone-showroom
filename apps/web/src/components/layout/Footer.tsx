import Link from "next/link";
import type { StoreInfoDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { SITE_NAME } from "@/lib/site";

async function getStoreInfo(): Promise<StoreInfoDto | null> {
  try {
    return await apiGet<StoreInfoDto>("/store", undefined, { revalidate: 300 });
  } catch {
    return null;
  }
}

export async function Footer() {
  const store = await getStoreInfo();
  const primaryLocation = store?.locations.find((l) => l.isPrimary) ?? store?.locations[0];

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-base font-semibold text-ink">{store?.name ?? SITE_NAME}</p>
          <p className="mt-3 max-w-xs text-sm text-muted">
            {store?.tagline ?? "Premium used iPhones, inspected and guaranteed."}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link href="/products" className="hover:text-ink">
                All iPhones
              </Link>
            </li>
            <li>
              <Link href="/promotions" className="hover:text-ink">
                Promotions
              </Link>
            </li>
            <li>
              <Link href="/store" className="hover:text-ink">
                Visit Store
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {store?.phone ? (
              <li>
                <a href={`tel:${store.phone}`} className="hover:text-ink">
                  {store.phone}
                </a>
              </li>
            ) : null}
            {store?.zaloLink ? (
              <li>
                <a href={store.zaloLink} className="hover:text-ink" target="_blank" rel="noreferrer">
                  Zalo
                </a>
              </li>
            ) : null}
            {store?.messengerLink ? (
              <li>
                <a href={store.messengerLink} className="hover:text-ink" target="_blank" rel="noreferrer">
                  Messenger
                </a>
              </li>
            ) : null}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Visit Us</p>
          {primaryLocation ? (
            <address className="mt-3 text-sm not-italic text-muted">
              {primaryLocation.addressLine}
              {primaryLocation.ward ? `, ${primaryLocation.ward}` : ""}, {primaryLocation.city}
            </address>
          ) : null}
        </div>
      </div>

      <div className="border-t border-border py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} {store?.name ?? SITE_NAME}. All rights reserved.
      </div>
    </footer>
  );
}
