import { Check, Clock, X, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export type ReminderStatus = "sent" | "pending" | "failed";

const CONFIG: Record<ReminderStatus, { label: string; variant: "success" | "secondary" | "destructive"; icon: LucideIcon }> = {
  sent: { label: "أُرسل", variant: "success", icon: Check },
  pending: { label: "سيُرسل", variant: "secondary", icon: Clock },
  failed: { label: "فشل الإرسال", variant: "destructive", icon: X },
};

export function ReminderStatusBadge({
  status,
  detail,
}: {
  status: ReminderStatus;
  detail?: string;
}) {
  const config = CONFIG[status];
  return (
    <Badge variant={config.variant}>
      <config.icon className="size-3" />
      {config.label}
      {detail ? ` ${detail}` : ""}
    </Badge>
  );
}
