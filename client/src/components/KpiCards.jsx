import { CalendarClock, DollarSign, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatCurrency } from "@/lib/utils";

export function KpiCards({ summary, loading }) {
  const {
    monthlyBurn = 0,
    yearlyProjection = 0,
    activeCount = 0,
    dueSoonCount = 0,
  } = summary || {};

  const hasDueSoon = dueSoonCount > 0;

  return (
    <section
      aria-label="Spend summary metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-sm font-medium text-slate-500">
            Monthly Burn
          </CardTitle>
          <DollarSign className="size-4 text-indigo-600" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight text-slate-900">
            {loading ? "—" : `${formatCurrency(monthlyBurn)} / mo`}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Normalized monthly active spend
          </p>
        </CardContent>
      </Card>

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-sm font-medium text-slate-500">
            Yearly Projection
          </CardTitle>
          <TrendingUp className="size-4 text-indigo-600" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight text-slate-900">
            {loading ? "—" : `${formatCurrency(yearlyProjection)} / yr`}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Projected 12-month outflow
          </p>
        </CardContent>
      </Card>

      <Card
        className={cn(
          "bg-white shadow-xs",
          hasDueSoon
            ? "border-amber-300 ring-1 ring-amber-200/70"
            : "border-slate-200"
        )}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-sm font-medium text-slate-500">
            Renewing in 7 Days
          </CardTitle>
          <CalendarClock
            className={cn(
              "size-4",
              hasDueSoon ? "text-amber-600" : "text-slate-400"
            )}
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "text-2xl font-bold tracking-tight",
              hasDueSoon ? "text-amber-600" : "text-slate-900"
            )}
          >
            {loading ? "—" : dueSoonCount}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {activeCount} active{" "}
            {activeCount === 1 ? "subscription" : "subscriptions"}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
