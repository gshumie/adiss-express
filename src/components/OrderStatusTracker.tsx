"use client";

import { ORDER_STATUSES } from "@/data/catalog";
import { OrderStatus } from "@/types/delivery";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  PackageCheck,
  Truck,
} from "lucide-react";

interface OrderStatusTrackerProps {
  status: OrderStatus;
  compact?: boolean;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; Icon: typeof Clock }
> = {
  Pending: { label: "Pending", Icon: Clock },
  Confirmed: { label: "Confirmed", Icon: CheckCircle2 },
  Preparing: { label: "Preparing", Icon: ChefHat },
  "Out for Delivery": { label: "On the Way", Icon: Truck },
  Delivered: { label: "Delivered", Icon: PackageCheck },
};

export function OrderStatusTracker({
  status,
  compact = false,
}: OrderStatusTrackerProps) {
  const currentIndex = ORDER_STATUSES.indexOf(status);

  return (
    <div className="w-full">
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {ORDER_STATUSES.map((step, index) => {
          const { label, Icon } = STATUS_META[step];
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isActive = isCompleted || isCurrent;

          return (
            <div key={step} className="flex flex-col items-center text-center">
              <div className="relative flex w-full items-center justify-center">
                {index > 0 && (
                  <div
                    className={`absolute left-0 right-1/2 top-1/2 h-0.5 -translate-y-1/2 ${
                      index <= currentIndex ? "bg-emerald-600" : "bg-slate-200"
                    }`}
                  />
                )}
                {index < ORDER_STATUSES.length - 1 && (
                  <div
                    className={`absolute left-1/2 right-0 top-1/2 h-0.5 -translate-y-1/2 ${
                      index < currentIndex ? "bg-emerald-600" : "bg-slate-200"
                    }`}
                  />
                )}
                <div
                  className={`relative z-10 flex items-center justify-center rounded-full border-2 transition ${
                    compact ? "h-7 w-7" : "h-9 w-9"
                  } ${
                    isCurrent
                      ? "border-emerald-600 bg-emerald-600 text-white shadow-sm ring-4 ring-emerald-100"
                      : isCompleted
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-400"
                  }`}
                >
                  <Icon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
                </div>
              </div>
              <span
                className={`mt-1.5 leading-tight ${
                  compact ? "text-[10px]" : "text-[11px]"
                } ${
                  isActive
                    ? "font-bold text-slate-950"
                    : "font-medium text-slate-400"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
