import type { Metadata } from "next";
import type { PromotionResponseDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { deletePromotionAction, togglePromotionAction } from "@/lib/actions/promotions.actions";
import { CreatePromotionForm } from "./PromotionForm";

export const metadata: Metadata = { title: "Promotions" };

export default async function PromotionsPage() {
  const promotions = await apiGet<PromotionResponseDto[]>("/admin/promotions");

  const columns: Column<PromotionResponseDto>[] = [
    { header: "Title", render: (p) => <span className="font-medium text-ink">{p.title}</span> },
    {
      header: "Dates",
      render: (p) => `${new Date(p.startDate).toLocaleDateString()} – ${new Date(p.endDate).toLocaleDateString()}`,
    },
    {
      header: "Status",
      render: (p) => <Badge tone={p.isActive ? "success" : "neutral"}>{p.isActive ? "Active" : "Inactive"}</Badge>,
    },
    {
      header: "Actions",
      render: (p) => (
        <div className="flex items-center gap-3">
          <form action={togglePromotionAction}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="isActive" value={(!p.isActive).toString()} />
            <button type="submit" className="text-sm font-medium text-accent hover:underline">
              {p.isActive ? "Deactivate" : "Activate"}
            </button>
          </form>
          <DeleteButton action={deletePromotionAction} hiddenFields={{ id: p.id }} />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Promotions" description="Announce sales and offers on the homepage." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <CreatePromotionForm />
        <DataTable columns={columns} rows={promotions} emptyTitle="No promotions yet" />
      </div>
    </div>
  );
}
