"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink, Plus, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CarThumbnail, imageOriginLabel } from "@/components/car-thumbnail";
import { DataTable } from "@/components/data-table";
import {
  api,
  formatPrice,
  getPicklesSyncStatus,
  imageSrc,
  mirrorPicklesThumbnails,
  startPicklesSync,
} from "@/lib/api";
import type { Car } from "@/lib/types";

const statusLabel: Record<string, string> = {
  auction: "Дуудлага",
  "in-stock": "Агуулахад",
  "in-transit": "Тээвэрт",
  order: "Захиалга",
};

export default function CarsPage() {
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "auction" | "pickles">("auction");
  const [syncing, setSyncing] = useState(false);
  const [mirroring, setMirroring] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ lite: "1" });
      if (filter === "auction") params.set("status", "auction");
      if (filter === "pickles") params.set("source", "pickles");
      const data = await api<Car[] | { items: Car[] }>(`/api/cars?${params}`);
      setCars(Array.isArray(data) ? data : data.items ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Машин ачаалж чадсангүй");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function mirrorThumbnails() {
    setMirroring(true);
    const toastId = toast.loading("Зургуудыг Cloudinary руу хуулж байна…");
    try {
      const result = await mirrorPicklesThumbnails(50);
      toast.success(
        `${result.updated} зураг шинэчлэгдлээ · үлдсэн ~${result.remaining ?? "?"}`,
        { id: toastId },
      );
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Алдаа гарлаа", {
        id: toastId,
      });
    } finally {
      setMirroring(false);
    }
  }

  async function syncPickles() {
    if (
      !confirm(
        "Pickles-оос шинэчлэх үү? Хуучин машинууд хадгалагдана, шинээр ирсэн нэмэгдэнэ, байгаа нь шинэчлэгдэнэ.",
      )
    ) {
      return;
    }
    setSyncing(true);
    const toastId = toast.loading("Синк эхэллээ… (хэдэн минут болж болно)");
    try {
      await startPicklesSync();

      const result = await new Promise<{
        fetched: number;
        created: number;
        updated: number;
      }>((resolve, reject) => {
        const poll = async () => {
          try {
            const status = await getPicklesSyncStatus();
            if (status.running) {
              setTimeout(poll, 2500);
              return;
            }
            if (status.error) {
              reject(new Error(status.error));
              return;
            }
            if (status.result) {
              resolve(status.result);
              return;
            }
            reject(new Error("Синк дүн гарсангүй"));
          } catch (e) {
            reject(e);
          }
        };
        poll();
      });

      toast.success(
        `Дууслаа: ${result.fetched} татсан · ${result.created} шинэ · ${result.updated} шинэчилсэн (устгагдаагүй)`,
        { id: toastId, duration: 8000 },
      );
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sync амжилтгүй", {
        id: toastId,
      });
    } finally {
      setSyncing(false);
    }
  }

  async function remove(car: Car) {
    if (!confirm(`${car.name}-г устгах уу?`)) return;
    try {
      await api(`/api/cars/${car.id}`, { method: "DELETE" });
      toast.success("Машин устгалаа");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Устгаж чадсангүй");
    }
  }

  const counts = useMemo(() => {
    const auction = cars.filter((c) => c.status === "auction").length;
    const pickles = cars.filter((c) => c.source === "pickles").length;
    const remoteImages = cars.filter((c) => imageSrc(c.image).startsWith("http")).length;
    return { auction, pickles, total: cars.length, remoteImages };
  }, [cars]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#e2e8f0] bg-gradient-to-br from-white via-white to-amber-50/50 p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "auction" as const, label: "Дуудлага" },
              { id: "pickles" as const, label: "Pickles" },
              { id: "all" as const, label: "Бүгд" },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === chip.id
                  ? "bg-[#0b1220] text-amber-400 shadow-md"
                  : "bg-white/80 text-[#64748b] ring-1 ring-[#e2e8f0] hover:text-[#0b1220]"
              }`}
            >
              {chip.label}
            </button>
          ))}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={mirroring || syncing}
              onClick={mirrorThumbnails}
              className="font-semibold"
            >
              <RefreshCw className={`size-4 ${mirroring ? "animate-spin" : ""}`} />
              {mirroring ? "Зураг…" : "Cloudinary зураг"}
            </Button>
            <Button
              type="button"
              disabled={syncing || mirroring}
              onClick={syncPickles}
              className="bg-amber-500 font-bold text-[#0b1220] hover:bg-amber-400"
            >
              <RefreshCw className={`size-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Синк хийж байна…" : "Pickles синк"}
            </Button>
            <span className="rounded-full bg-[#0b1220]/5 px-3 py-1 text-xs font-medium text-[#475569]">
              {counts.total} машин
            </span>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#64748b]">
          Pickles зураг нь гадаад сайтаас шууд ачаалагдахгүй (hotlink хориг).{" "}
          <span className="font-semibold text-[#0b1220]">Cloudinary</span> тохируулсан бол backend
          автоматаар хуулна — эсвэл доорх товчийг дарж thumbnail-ийг Cloudinary руу шилжүүлнэ. Одоо{" "}
          <span className="font-medium text-amber-700">{counts.remoteImages}</span> машин Pickles URL
          дээр байна.
        </p>
      </div>

      <DataTable
        variant="auction"
        rows={cars}
        rowKey={(car) => car.uuid || car.slug || String(car.id)}
        loading={loading}
        emptyText="Машин олдсонгүй."
        searchPlaceholder="Нэр, брэнд, слаг хайх"
        searchKeys={["name", "brand", "slug", "externalId"]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={syncing}
              onClick={syncPickles}
              className="border-[#0b1220]/20 font-semibold text-[#0b1220]"
            >
              <RefreshCw data-icon="inline-start" className={syncing ? "animate-spin" : ""} />
              {syncing ? "Sync…" : "Pickles sync"}
            </Button>
            <Button
              nativeButton={false}
              className="bg-amber-500 font-semibold text-[#0b1220] hover:bg-amber-400"
              render={<Link href="/cars/new" />}
            >
              <Plus data-icon="inline-start" />
              Машин нэмэх
            </Button>
          </div>
        }
        onEdit={(car) => router.push(`/cars/${car.id}`)}
        onDelete={remove}
        columns={[
          {
            key: "name",
            label: "Машин",
            render: (car) => (
              <div className="flex items-center gap-3">
                <CarThumbnail src={car.image} alt={car.name} />
                <div className="min-w-0">
                  <p className="font-semibold text-[#0b1220]">{car.name}</p>
                  <p className="truncate text-xs text-[#64748b]">
                    {car.slug}
                    {car.externalId ? ` · #${car.externalId}` : ""}
                  </p>
                  <p className="text-[10px] font-medium text-amber-700/90">
                    {imageOriginLabel(car.image)}
                  </p>
                </div>
              </div>
            ),
          },
          {
            key: "brand",
            label: "Брэнд",
            className: "font-medium text-[#334155]",
          },
          {
            key: "price",
            label: "Үнэ",
            render: (car) =>
              Number(car.price) > 0 ? (
                <span className="font-semibold text-[#0b1220]">{formatPrice(Number(car.price))}</span>
              ) : (
                <span className="text-sm text-[#94a3b8]">Дуудлагын үнэ</span>
              ),
          },
          {
            key: "status",
            label: "Төлөв",
            render: (car) => (
              <Badge
                variant={car.status === "auction" ? "default" : "secondary"}
                className={
                  car.status === "auction"
                    ? "border border-amber-600/20 bg-amber-100 font-semibold text-amber-900 hover:bg-amber-100"
                    : ""
                }
              >
                {statusLabel[car.status] || car.status}
              </Badge>
            ),
          },
          { key: "year", label: "Он", className: "tabular-nums text-[#475569]" },
          {
            key: "source",
            label: "Эх",
            sortable: false,
            render: (car) =>
              car.sourceUrl ? (
                <a
                  href={car.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0b1220]/5 px-2 py-1 text-xs font-semibold text-[#0b1220] hover:bg-amber-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  Pickles
                  <ExternalLink className="size-3 text-amber-600" />
                </a>
              ) : (
                <span className="text-xs text-[#94a3b8]">—</span>
              ),
          },
        ]}
      />
    </div>
  );
}