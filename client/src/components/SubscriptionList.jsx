import {
  AlertCircle,
  Loader2,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  cn,
  formatBillingDate,
  formatCurrency,
  getDueStatus,
} from "@/lib/utils";

const STATUS_STYLES = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  paused: "border-amber-200 bg-amber-50 text-amber-700",
  cancelled: "border-slate-200 bg-slate-100 text-slate-600",
};

const STATUS_LABELS = {
  active: "Active",
  paused: "Paused",
  cancelled: "Cancelled",
};

const CATEGORY_STYLES = {
  Streaming: "border-indigo-200 bg-indigo-50 text-indigo-700",
  SaaS: "border-sky-200 bg-sky-50 text-sky-700",
  Cloud: "border-violet-200 bg-violet-50 text-violet-700",
  Fitness: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Other: "border-slate-200 bg-slate-50 text-slate-700",
};

function DueBadge({ nextBillingDate, status }) {
  const dueStatus = getDueStatus(nextBillingDate, status);
  if (dueStatus === "overdue") {
    return (
      <Badge
        variant="outline"
        className="border-red-200 bg-red-50 text-red-700"
      >
        Overdue
      </Badge>
    );
  }
  if (dueStatus === "due_soon") {
    return (
      <Badge
        variant="outline"
        className="border-amber-200 bg-amber-50 text-amber-700"
      >
        Due Soon
      </Badge>
    );
  }
  return null;
}

function SubscriptionActions({
  subscription,
  isBusy,
  onRenew,
  onTogglePause,
  onEdit,
  onDelete,
}) {
  const isCancelled = subscription.status === "cancelled";
  const isPaused = subscription.status === "paused";

  const handleDeleteClick = () => {
    const confirmed = window.confirm(
      `Delete "${subscription.name}"? This action cannot be undone.`
    );
    if (confirmed) {
      onDelete(subscription._id);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="xs"
        disabled={isCancelled || isBusy}
        onClick={() => onRenew(subscription._id)}
        title={
          isCancelled
            ? "Cannot renew a cancelled subscription"
            : "Roll forward next billing date"
        }
      >
        <RefreshCw className="size-3" aria-hidden="true" />
        Renew
      </Button>

      <Button
        type="button"
        variant="outline"
        size="xs"
        disabled={isCancelled || isBusy}
        onClick={() => onTogglePause(subscription)}
        title={
          isCancelled
            ? "Edit subscription to reactivate"
            : isPaused
              ? "Resume subscription"
              : "Pause subscription"
        }
      >
        {isPaused ? (
          <>
            <Play className="size-3" aria-hidden="true" />
            Resume
          </>
        ) : (
          <>
            <Pause className="size-3" aria-hidden="true" />
            Pause
          </>
        )}
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="xs"
        disabled={isBusy}
        onClick={() => onEdit(subscription)}
        aria-label={`Edit ${subscription.name}`}
      >
        <Pencil className="size-3" aria-hidden="true" />
        Edit
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="xs"
        disabled={isBusy}
        onClick={handleDeleteClick}
        className="text-red-600 hover:bg-red-50 hover:text-red-700"
        aria-label={`Delete ${subscription.name}`}
      >
        <Trash2 className="size-3" aria-hidden="true" />
        Delete
      </Button>
    </div>
  );
}

export function SubscriptionList({
  subscriptions,
  loading,
  error,
  busyId,
  hasActiveFilters,
  onDismissError,
  onResetFilters,
  onAddClick,
  onEditClick,
  onRenew,
  onTogglePause,
  onDelete,
}) {
  return (
    <section aria-label="Subscriptions list" className="space-y-3">
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="text-red-700 hover:bg-red-100"
          >
            <X className="size-3.5" />
          </Button>
        </div>
      )}

      {loading ? (
        <Card className="border-slate-200 bg-white py-12 shadow-xs">
          <CardContent className="flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="size-6 animate-spin text-indigo-600" />
            <p className="text-sm font-medium">Loading subscriptions...</p>
          </CardContent>
        </Card>
      ) : subscriptions.length === 0 ? (
        <Card className="border-slate-200 bg-white py-12 shadow-xs">
          <CardContent className="flex flex-col items-center justify-center gap-3 text-center">
            <p className="max-w-md text-sm text-slate-600">
              No subscriptions found. Add your first subscription to track your
              burn rate.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                onClick={onAddClick}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add Subscription
              </Button>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onResetFilters}
                >
                  Clear filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden border-slate-200 bg-white py-0 shadow-xs md:block">
            <Table>
              <TableHeader className="bg-slate-50/70">
                <TableRow className="hover:bg-slate-50/70">
                  <TableHead className="pl-4">Subscription</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Next Billing</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.map((sub) => {
                  const isBusy = busyId === sub._id;
                  const cycleSuffix = sub.billingCycle === "yearly" ? "yr" : "mo";

                  return (
                    <TableRow key={sub._id}>
                      <TableCell className="max-w-64 pl-4 whitespace-normal">
                        <div className="font-medium text-slate-900">
                          {sub.name}
                        </div>
                        {sub.notes && (
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {sub.notes}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            CATEGORY_STYLES[sub.category] ||
                              CATEGORY_STYLES.Other
                          )}
                        >
                          {sub.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-slate-900">
                        {formatCurrency(sub.amount)} / {cycleSuffix}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-slate-700">
                            {formatBillingDate(sub.nextBillingDate)}
                          </span>
                          <DueBadge
                            nextBillingDate={sub.nextBillingDate}
                            status={sub.status}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            STATUS_STYLES[sub.status] || STATUS_STYLES.cancelled
                          )}
                        >
                          {STATUS_LABELS[sub.status] || sub.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <SubscriptionActions
                          subscription={sub}
                          isBusy={isBusy}
                          onRenew={onRenew}
                          onTogglePause={onTogglePause}
                          onEdit={onEditClick}
                          onDelete={onDelete}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Card View */}
          <div className="space-y-3 md:hidden">
            {subscriptions.map((sub) => {
              const isBusy = busyId === sub._id;
              const cycleSuffix = sub.billingCycle === "yearly" ? "yr" : "mo";

              return (
                <Card
                  key={sub._id}
                  className="border-slate-200 bg-white py-4 shadow-xs"
                >
                  <CardContent className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-medium text-slate-900">
                          {sub.name}
                        </h3>
                        {sub.notes && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                            {sub.notes}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-semibold text-slate-900">
                        {formatCurrency(sub.amount)} / {cycleSuffix}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className={cn(
                          CATEGORY_STYLES[sub.category] ||
                            CATEGORY_STYLES.Other
                        )}
                      >
                        {sub.category}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={cn(
                          STATUS_STYLES[sub.status] || STATUS_STYLES.cancelled
                        )}
                      >
                        {STATUS_LABELS[sub.status] || sub.status}
                      </Badge>
                      <DueBadge
                        nextBillingDate={sub.nextBillingDate}
                        status={sub.status}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                      <span>
                        Next: {formatBillingDate(sub.nextBillingDate)}
                      </span>
                      <SubscriptionActions
                        subscription={sub}
                        isBusy={isBusy}
                        onRenew={onRenew}
                        onTogglePause={onTogglePause}
                        onEdit={onEditClick}
                        onDelete={onDelete}
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
