import { Badge } from "@/components/ui/Form";
import { ORDER_STATUS_LABELS } from "@/lib/i18n";
import type { OrderStatus } from "@/lib/types";

const TONE: Record<OrderStatus, "brand" | "blue" | "amber" | "green" | "neutral" | "red"> = {
  new: "brand",
  accepted: "blue",
  cooking: "amber",
  ready: "green",
  completed: "neutral",
  cancelled: "red",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={TONE[status]}>
      {status === "new" && <span className="size-1.5 animate-pulse rounded-full bg-brand" />}
      {ORDER_STATUS_LABELS[status].ru}
    </Badge>
  );
}

export function TestBadge() {
  return (
    <Badge tone="amber" className="whitespace-nowrap">
      Тестовые данные
    </Badge>
  );
}
