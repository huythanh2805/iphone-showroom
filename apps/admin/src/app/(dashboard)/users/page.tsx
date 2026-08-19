import type { Metadata } from "next";
import type { UserResponseDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { deleteUserAction, toggleUserActiveAction } from "@/lib/actions/users.actions";
import { CreateUserForm } from "./UserForm";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const users = await apiGet<UserResponseDto[]>("/admin/users");

  const columns: Column<UserResponseDto>[] = [
    { header: "Name", render: (u) => <span className="font-medium text-ink">{u.name}</span> },
    { header: "Email", render: (u) => u.email },
    { header: "Role", render: (u) => <Badge tone="neutral">{u.role}</Badge> },
    {
      header: "Status",
      render: (u) => <Badge tone={u.isActive ? "success" : "neutral"}>{u.isActive ? "Active" : "Disabled"}</Badge>,
    },
    {
      header: "Actions",
      render: (u) => (
        <div className="flex items-center gap-3">
          <form action={toggleUserActiveAction}>
            <input type="hidden" name="id" value={u.id} />
            <input type="hidden" name="isActive" value={(!u.isActive).toString()} />
            <button type="submit" className="text-sm font-medium text-accent hover:underline">
              {u.isActive ? "Disable" : "Enable"}
            </button>
          </form>
          <DeleteButton action={deleteUserAction} hiddenFields={{ id: u.id }} confirmMessage={`Remove ${u.name}?`} />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Users" description="Staff accounts with dashboard access." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <CreateUserForm />
        <DataTable columns={columns} rows={users} emptyTitle="No users yet" />
      </div>
    </div>
  );
}
