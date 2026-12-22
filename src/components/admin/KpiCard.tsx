import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  hint?: string;
  trend?: { value: string; direction: "up" | "down" };
  tone?: "default" | "success" | "warning" | "destructive";
}) {
  return (
    <Card>
      <CardContent className="flex h-full flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          <Icon
            className={cn(
              "size-5 shrink-0",
              tone === "default" && "text-primary",
              tone === "success" && "text-success",
              tone === "warning" && "text-warning",
              tone === "destructive" && "text-destructive"
            )}
          />
        </div>
        <div className="mt-3 flex items-end justify-between gap-2">
          <p dir="ltr" className="font-display text-3xl font-bold leading-none sm:text-4xl">
            {value}
          </p>
          {trend ? (
            <span
              className={cn(
                "flex items-center gap-1 text-xs font-medium",
                trend.direction === "up" ? "text-success" : "text-destructive"
              )}
            >
              {trend.direction === "up" ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <TrendingDown className="size-3.5" />
              )}
              <span dir="ltr">{trend.value}</span>
            </span>
          ) : null}
        </div>
        {hint ? <p className="mt-auto pt-3 text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}
