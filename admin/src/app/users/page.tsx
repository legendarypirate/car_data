"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table";
import { api } from "@/lib/api";
import type { AppUser } from "@/lib/types";

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      setUsers(await api<AppUser[]>("/api/users"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Хэрэглэгч ачаалж чадсангүй");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(user: AppUser) {
    if (!confirm(`${user.name} (${user.phone})-г устгах уу?`)) return;
    try {
      await api(`/api/users/${user.id}`, { method: "DELETE" });
      toast.success("Хэрэглэгч устгалаа");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Устгаж чадсангүй");
    }
  }

  return (
    <DataTable
      rows={users}
      loading={loading}
      emptyText="Хэрэглэгч бүртгэлгүй."
      searchPlaceholder="Нэр, утас, имэйл хайх"
      searchKeys={["name", "phone", "email"]}
      onEdit={(user) => router.push(`/users/${user.id}`)}
      onDelete={remove}
      columns={[
        {
          key: "name",
          label: "Хэрэглэгч",
          render: (user) => (
            <div>
              <p className="font-semibold text-[#0b1220]">{user.name}</p>
              <p className="text-xs text-[#64748b]">ID #{user.id}</p>
            </div>
          ),
        },
        { key: "phone", label: "Утас", className: "font-medium tabular-nums" },
        {
          key: "email",
          label: "Имэйл",
          render: (user) =>
            user.email.includes("@auscars.internal") ||
            user.email.includes("@autobridge.internal") ? (
              <span className="text-[#94a3b8]">—</span>
            ) : (
              user.email
            ),
        },
        {
          key: "phoneVerifiedAt",
          label: "Баталгаа",
          render: (user) =>
            user.phoneVerifiedAt ? (
              <Badge className="bg-emerald-100 text-emerald-900 hover:bg-emerald-100">verify.mn</Badge>
            ) : (
              <Badge variant="secondary">—</Badge>
            ),
        },
        {
          key: "activityCount",
          label: "Үйлдэл",
          className: "tabular-nums",
          render: (user) => user.activityCount ?? 0,
        },
        {
          key: "inquiryCount",
          label: "Хүсэлт",
          className: "tabular-nums",
          render: (user) => user.inquiryCount ?? 0,
        },
        {
          key: "isActive",
          label: "Төлөв",
          render: (user) => (
            <Badge variant={user.isActive ? "default" : "secondary"}>
              {user.isActive ? "Идэвхтэй" : "Идэвхгүй"}
            </Badge>
          ),
        },
        {
          key: "createdAt",
          label: "Бүртгэсэн",
          render: (user) =>
            user.createdAt ? new Date(user.createdAt).toLocaleDateString("mn-MN") : "—",
        },
      ]}
    />
  );
}