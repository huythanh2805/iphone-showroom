import type { Metadata } from "next";
import type { StoreInfoDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateLocationForm, LocationCard } from "./LocationForms";

export const metadata: Metadata = { title: "Store Locations" };

export default async function StoreLocationsPage() {
  const store = await apiGet<StoreInfoDto>("/admin/store");

  return (
    <div>
      <PageHeader title="Store Locations" description="Manage every showroom location, hours, and map." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <CreateLocationForm />
        <div className="space-y-4">
          {store.locations.map((location) => (
            <LocationCard key={location.id} location={location} />
          ))}
          {store.locations.length === 0 ? (
            <p className="text-sm text-muted">No locations yet. Add your first one.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
