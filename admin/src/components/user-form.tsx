"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import type { AppUser } from "@/lib/types";

export function UserForm({ user }: { user: AppUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(
    user.email.includes("@auscars.internal") ||
    user.email.includes("@autobridge.internal")
      ? ""
      : user.email,
  );
  const [phone, setPhone] = useState(user.phone.replace(/\D/g, "").slice(-8));
  const [isActive, setIsActive] = useState(user.isActive);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/api/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          phone,
          isActive,
          ...(email.trim() ? { email: email.trim() } : {}),
        }),
      });
      toast.success("Хэрэглэгч шинэчлэгдлээ");
      router.push("/users");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Хадгалж чадсангүй");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-lg gap-4">
      <div className="grid gap-2">
        <Label htmlFor="name">Нэр</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="phone">Утас</Label>
        <Input
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 8))}
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Имэйл</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="optional@mail.mn"
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="active"
          checked={isActive}
          onCheckedChange={(v) => setIsActive(v === true)}
        />
        <Label htmlFor="active">Идэвхтэй бүртгэл</Label>
      </div>
      {user.phoneVerifiedAt && (
        <p className="text-xs text-[#64748b]">
          verify.mn: {new Date(user.phoneVerifiedAt).toLocaleString("mn-MN")}
        </p>
      )}
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={saving} className="bg-[#0b1220]">
          {saving ? "Хадгалж байна…" : "Хадгалах"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/users")}>
          Буцах
        </Button>
      </div>
    </form>
  );
}