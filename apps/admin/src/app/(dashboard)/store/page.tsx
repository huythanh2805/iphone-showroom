import type { Metadata } from "next";
import type { StoreInfoDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { StoreInfoForm } from "./StoreInfoForm";

export const metadata: Metadata = { title: "Store Information" };

export default async function StoreInfoPage() {
  const store = await apiGet<StoreInfoDto>("/admin/store");

  return (
    <div>
      <PageHeader title="Store Information" description="Shown across the customer-facing site." />
      <StoreInfoForm store={store} />
    </div>
  );
}
