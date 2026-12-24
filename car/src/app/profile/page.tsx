"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import {
  DashboardData,
  fetchDashboard,
  logoutApi,
  updateProfile,
  type InquiryRow,
  type UserActivityRow,
} from "@/lib/auth";
import { isPlaceholderUserEmail } from "@/lib/brand";
import { formatAmount } from "@/lib/format";

type ProfileSection =
  | "overview"
  | "account"
  | "activity"
  | "inquiries"
  | "saved"
  | "estimates";

const NAV: { id: ProfileSection; label: string; hint: string }[] = [
  { id: "overview", label: "Тойм", hint: "Статистик" },
  { id: "account", label: "Профайл", hint: "Мэдээлэл" },
  { id: "activity", label: "Үйл ажиллагаа", hint: "Бүх түүх" },
  { id: "estimates", label: "Үнэ тооцоолол", hint: "Импорт" },
  { id: "saved", label: "Хадгалсан", hint: "Watchlist" },
  { id: "inquiries", label: "Захиалга", hint: "Хүсэлт" },
];

function activityLabel(row: UserActivityRow) {
  switch (row.type) {
    case "price_estimate":
      return "Үнэ тооцоолол";
    case "saved_car":
      return "Хадгалсан";
    case "viewed_car":
      return "Үзсэн";
    case "inquiry":
      return "Захиалга";
    default:
      return row.type;
  }
}

function activityBadge(type: string) {
  switch (type) {
    case "price_estimate":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "saved_car":
      return "bg-[#0b3b24]/10 text-[#0b3b24] border-[#0b3b24]/20";
    case "viewed_car":
      return "bg-slate-50 text-slate-600 border-slate-200";
    case "inquiry":
      return "bg-[#b4532a]/10 text-[#b4532a] border-[#b4532a]/20";
    default:
      return "bg-white text-[#64748b] border-[#e2e8f0]";
  }
}

function carHref(row: UserActivityRow) {
  if (row.carUuid) return `/inventory/${row.carUuid}`;
  if (row.carSlug) return `/inventory/${row.carSlug}`;
  return "/inventory";
}

function userInitial(name: string) {
  return (name.trim().charAt(0) || "A").toUpperCase();
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, signOut, refresh } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [section, setSection] = useState<ProfileSection>("overview");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmail(isPlaceholderUserEmail(user.email) ? "" : user.email);
    setLoadError("");
    fetchDashboard()
      .then(setData)
      .catch((e) =>
        setLoadError(e instanceof Error ? e.message : "Ачаалж чадсангүй"),
      );
  }, [user]);

  const filteredActivities = useMemo(() => {
    if (!data) return [];
    if (section === "saved") {
      return data.activities.filter((a) => a.type === "saved_car");
    }
    if (section === "estimates") {
      return data.activities.filter((a) => a.type === "price_estimate");
    }
    if (section === "activity" || section === "overview") {
      return data.activities;
    }
    return data.activities;
  }, [data, section]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await updateProfile({
        name: name.trim(),
        ...(email.trim() ? { email: email.trim() } : {}),
      });
      await refresh();
      setData((prev) => (prev ? { ...prev, user: updated } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Хадгалж чадсангүй");
    } finally {
      setSaving(false);
    }
  }

  async function onLogout() {
    await logoutApi();
    signOut();
    router.push("/");
  }

  if (loading || !user) {
    return (
      <main className="min-h-[60vh] bg-[#f7f5ef] flex items-center justify-center">
        <p className="text-sm text-[#6b6f68]">Ачаалж байна…</p>
      </main>
    );
  }

  const stats = data?.stats;

  return (
    <main className="min-h-screen bg-[#f7f5ef] pb-16">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Mobile section picker */}
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-bold transition ${
                section === item.id
                  ? "bg-[#0b3b24] text-white"
                  : "border border-[#e8e3d9] bg-white text-[#141a15]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left sidebar */}
          <aside className="w-full shrink-0 lg:sticky lg:top-[86px] lg:w-[260px]">
            <div className="overflow-hidden rounded-2xl border border-[#e8e3d9] bg-white shadow-[0_2px_12px_rgba(20,26,21,0.04)]">
              <div className="bg-gradient-to-br from-[#0b3b24] to-[#112a1d] px-5 py-6 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-lg font-extrabold backdrop-blur-sm">
                    {userInitial(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-extrabold leading-tight">
                      {user.name}
                    </p>
                    <p className="truncate text-[12px] text-white/75">{user.phone}</p>
                  </div>
                </div>
                {user.phoneVerifiedAt && (
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    verify.mn баталгаажсан
                  </span>
                )}
              </div>

              <nav className="hidden flex-col p-2 lg:flex">
                {NAV.map((item) => {
                  const active = section === item.id;
                  const count =
                    item.id === "inquiries"
                      ? data?.inquiries.length
                      : item.id === "saved"
                        ? stats?.savedCars
                        : item.id === "estimates"
                          ? stats?.priceEstimates
                          : undefined;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSection(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                        active
                          ? "bg-[#f7f5ef] text-[#0b3b24]"
                          : "text-[#141a15] hover:bg-[#faf8f3]"
                      }`}
                    >
                      <span>
                        <span className="block text-[13px] font-bold">{item.label}</span>
                        <span className="block text-[10px] font-medium text-[#8e9289]">
                          {item.hint}
                        </span>
                      </span>
                      {count != null && count > 0 && (
                        <span
                          className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold ${
                            active ? "bg-[#0b3b24] text-white" : "bg-[#e8e3d9] text-[#6b6f68]"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-[#f0ece3] p-3 space-y-1">
                <Link
                  href="/inventory"
                  className="flex h-10 items-center justify-center rounded-xl text-[12px] font-semibold text-[#0b3b24] hover:bg-[#f7f5ef]"
                >
                  Дуудлага үзэх →
                </Link>
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex h-10 w-full items-center justify-center rounded-xl border border-[#e8e3d9] text-[12px] font-semibold text-[#6b6f68] hover:border-[#b4532a]/30 hover:text-[#b4532a]"
                >
                  Гарах
                </button>
              </div>
            </div>
          </aside>

          {/* Main panel */}
          <div className="min-w-0 flex-1 space-y-6">
            {loadError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {loadError}
              </div>
            )}

            {section === "overview" && (
              <OverviewPanel
                stats={stats}
                activities={data?.activities.slice(0, 5) || []}
                inquiries={data?.inquiries.slice(0, 3) || []}
                onNavigate={setSection}
              />
            )}

            {section === "account" && (
              <PanelShell title="Профайлын мэдээлэл" subtitle="Нэр, имэйл засварлах">
                <form onSubmit={onSave} className="max-w-lg space-y-4">
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium text-[#6b6f68]">Бүтэн нэр</span>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-11 rounded-xl border border-[#e8e3d9] bg-[#faf8f3] px-3 outline-none focus:border-[#0b3b24] focus:bg-white focus:ring-1 focus:ring-[#0b3b24]"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium text-[#6b6f68]">Утас</span>
                    <input
                      value={user.phone}
                      disabled
                      className="h-11 cursor-not-allowed rounded-xl border border-[#e8e3d9] bg-[#f0ece3] px-3 text-[#6b6f68]"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium text-[#6b6f68]">Имэйл</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@mail.mn"
                      className="h-11 rounded-xl border border-[#e8e3d9] bg-[#faf8f3] px-3 outline-none focus:border-[#0b3b24] focus:bg-white focus:ring-1 focus:ring-[#0b3b24]"
                    />
                  </label>
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={saving}
                    className="h-11 rounded-full bg-[#0b3b24] px-6 text-sm font-bold text-white hover:bg-[#082d1b] disabled:opacity-60"
                  >
                    {saving ? "Хадгалж байна…" : "Өөрчлөлт хадгалах"}
                  </button>
                </form>
              </PanelShell>
            )}

            {(section === "activity" || section === "saved" || section === "estimates") && (
              <PanelShell
                title={
                  section === "saved"
                    ? "Хадгалсан машинууд"
                    : section === "estimates"
                      ? "Импортын үнэ тооцоолол"
                      : "Үйл ажиллагааны түүх"
                }
                subtitle="Дуудлага, үзэлт, тооцоолол, захиалга"
              >
                <ActivityList
                  rows={filteredActivities}
                  emptyMessage={
                    section === "saved"
                      ? "Хадгалсан машин байхгүй."
                      : section === "estimates"
                        ? "Үнэ тооцоолол хийгээгүй байна."
                        : "Түүх байхгүй. Машин үзэх эсвэл «Үнэ оруулах» ашиглана уу."
                  }
                />
              </PanelShell>
            )}

            {section === "inquiries" && (
              <PanelShell title="Захиалгын хүсэлтүүд" subtitle="AusCars-д илгээсэн хүсэлтүүд">
                <InquiryList rows={data?.inquiries || []} />
              </PanelShell>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function PanelShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#e8e3d9] bg-white shadow-[0_2px_12px_rgba(20,26,21,0.04)]">
      <div className="border-b border-[#f0ece3] px-5 py-5 sm:px-6">
        <h1 className="text-[20px] font-extrabold tracking-tight text-[#141a15]">{title}</h1>
        {subtitle && <p className="mt-1 text-[13px] text-[#6b6f68]">{subtitle}</p>}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

function OverviewPanel({
  stats,
  activities,
  inquiries,
  onNavigate,
}: {
  stats?: DashboardData["stats"];
  activities: UserActivityRow[];
  inquiries: InquiryRow[];
  onNavigate: (s: ProfileSection) => void;
}) {
  const cards = [
    {
      label: "Хадгалсан",
      value: stats?.savedCars ?? 0,
      section: "saved" as const,
    },
    {
      label: "Үнэ тооцоолол",
      value: stats?.priceEstimates ?? 0,
      section: "estimates" as const,
    },
    {
      label: "Захиалга",
      value: stats?.inquiries ?? 0,
      section: "inquiries" as const,
    },
    {
      label: "Үзэлт / үйлдэл",
      value: stats?.activityTotal ?? 0,
      section: "activity" as const,
    },
  ];

  return (
    <>
      <PanelShell title="Тойм" subtitle="Таны дуудлагын данс">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.section)}
              className="rounded-2xl border border-[#e8e3d9] bg-[#faf8f3] p-4 text-left transition hover:border-[#0b3b24]/40 hover:shadow-md"
            >
              <p className="text-[28px] font-extrabold leading-none text-[#0b3b24]">
                {card.value}
              </p>
              <p className="mt-2 text-[12px] font-bold text-[#6b6f68]">{card.label}</p>
            </button>
          ))}
        </div>
      </PanelShell>

      <div className="grid gap-6 lg:grid-cols-2">
        <PanelShell title="Сүүлийн үйлдлүүд">
          {activities.length === 0 ? (
            <EmptyHint message="Одоогоор үйлдэл байхгүй." href="/inventory" />
          ) : (
            <>
              <ActivityList rows={activities} compact />
              <button
                type="button"
                onClick={() => onNavigate("activity")}
                className="mt-4 text-[12px] font-bold text-[#0b3b24] hover:underline"
              >
                Бүгдийг харах →
              </button>
            </>
          )}
        </PanelShell>

        <PanelShell title="Сүүлийн захиалгууд">
          {inquiries.length === 0 ? (
            <EmptyHint message="Захиалга илгээгээгүй байна." href="/contact" />
          ) : (
            <>
              <InquiryList rows={inquiries} compact />
              <button
                type="button"
                onClick={() => onNavigate("inquiries")}
                className="mt-4 text-[12px] font-bold text-[#0b3b24] hover:underline"
              >
                Бүгдийг харах →
              </button>
            </>
          )}
        </PanelShell>
      </div>
    </>
  );
}

function EmptyHint({
  message,
  href,
}: {
  message: string;
  href: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#d8d2c5] bg-[#faf8f3] px-4 py-8 text-center">
      <p className="text-sm text-[#6b6f68]">{message}</p>
      <Link
        href={href}
        className="mt-3 inline-flex h-9 items-center rounded-full bg-[#0b3b24] px-4 text-[12px] font-bold text-white"
      >
        Эхлэх
      </Link>
    </div>
  );
}

function ActivityList({
  rows,
  emptyMessage = "Түүх байхгүй.",
  compact = false,
}: {
  rows: UserActivityRow[];
  emptyMessage?: string;
  compact?: boolean;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-[#6b6f68]">{emptyMessage}</p>;
  }

  return (
    <ul className={compact ? "space-y-2" : "space-y-3"}>
      {rows.map((row) => (
        <li
          key={row.id}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f0ece3] bg-[#faf8f3] ${
            compact ? "px-3 py-2.5" : "px-4 py-3.5"
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${activityBadge(row.type)}`}
              >
                {activityLabel(row)}
              </span>
              <span className="text-[11px] text-[#8e9289]">
                {new Date(row.createdAt).toLocaleString("mn-MN")}
              </span>
            </div>
            <p className="mt-1 truncate text-[14px] font-bold text-[#141a15]">
              {row.carLabel || "Машин"}
            </p>
            {row.type === "price_estimate" && row.meta?.total != null && (
              <p className="mt-0.5 text-[12px] font-semibold text-[#b4532a]">
                Нийт: ₮ {formatAmount(Number(row.meta.total))}
              </p>
            )}
          </div>
          <Link
            href={carHref(row)}
            className="shrink-0 rounded-full border border-[#e8e3d9] bg-white px-3 py-1.5 text-[11px] font-bold text-[#0b3b24] hover:border-[#0b3b24]"
          >
            Үзэх
          </Link>
        </li>
      ))}
    </ul>
  );
}

function InquiryList({
  rows,
  compact = false,
}: {
  rows: InquiryRow[];
  compact?: boolean;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-[#6b6f68]">Захиалгын түүх байхгүй.</p>;
  }

  const statusLabel: Record<string, string> = {
    new: "Шинэ",
    contacted: "Холбогдсон",
    closed: "Дууссан",
  };

  return (
    <ul className={compact ? "space-y-2" : "space-y-3"}>
      {rows.map((inq) => (
        <li
          key={inq.id}
          className={`rounded-xl border border-[#f0ece3] bg-[#faf8f3] ${
            compact ? "px-3 py-2.5" : "px-4 py-3.5"
          }`}
        >
          <p className="text-[14px] font-bold text-[#141a15]">{inq.car}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-[#0b3b24] border border-[#e8e3d9]">
              {statusLabel[inq.status] || inq.status}
            </span>
            <span className="text-[#8e9289]">
              {new Date(inq.createdAt).toLocaleString("mn-MN")}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}