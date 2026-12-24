"use client";

import { useEffect, useRef } from "react";
import type { Car } from "@/data/cars";
import { logActivity } from "@/lib/auth";

export function LogCarView({ car }: { car: Car }) {
  const logged = useRef(false);

  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    const uuid = car.uuid ? String(car.uuid) : undefined;
  void logActivity({
      type: "viewed_car",
      carUuid: uuid,
      carSlug: car.slug,
      carId: typeof car.id === "number" ? car.id : undefined,
      carLabel: `${car.brand} ${car.name}`,
    });
  }, [car]);

  return null;
}