"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { UserForm } from "@/components/user-form";
import { api } from "@/lib/api";
import type { AppUser } from "@/lib/types";

export default function EditUserPage() {
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState<AppUser | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<AppUser>(`/api/users/${params.id}`)
      .then(setUser)
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }
  if (!user) {
    return <p className="text-sm text-muted-foreground">Ачаалж байна...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 ring-1 ring-foreground/10">
      <h2 className="mb-6 text-xl font-semibold">{user.name} засах</h2>
      <UserForm user={user} />
    </div>
  );
}