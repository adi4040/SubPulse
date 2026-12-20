import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BILLING_CYCLES,
  CATEGORIES,
  cn,
  STATUSES,
  toDateInputValue,
} from "@/lib/utils";

const getInitialFormState = (subscription) => {
  if (subscription) {
    return {
      name: subscription.name || "",
      category: subscription.category || "Streaming",
      amount:
        subscription.amount !== undefined ? String(subscription.amount) : "",
      billingCycle: subscription.billingCycle || "monthly",
      nextBillingDate: toDateInputValue(subscription.nextBillingDate),
      status: subscription.status || "active",
      notes: subscription.notes || "",
    };
  }

  return {
    name: "",
    category: "Streaming",
    amount: "",
    billingCycle: "monthly",
    nextBillingDate: "",
    status: "active",
    notes: "",
  };
};

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-red-600">{message}</p>;
}

export function SubscriptionModal({
  open,
  subscription,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(subscription);
  const [formData, setFormData] = useState(() =>
    getInitialFormState(subscription)
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setFormData(getInitialFormState(subscription));
      setFieldErrors({});
      setFormError(null);
      setSaving(false);
    }
  }, [open, subscription]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) {
      setFormError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setFormError(null);

    const payload = {
      name: formData.name,
      category: formData.category,
      amount: formData.amount === "" ? "" : Number(formData.amount),
      billingCycle: formData.billingCycle,
      nextBillingDate: formData.nextBillingDate,
      status: formData.status,
      notes: formData.notes,
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      if (err?.details && typeof err.details === "object") {
        setFieldErrors(err.details);
      } else {
        setFormError(err?.message || "Failed to save subscription.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && !saving && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Subscription" : "Add Subscription"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update subscription details, billing cycle, or status."
              : "Track a recurring subscription in your burn rate."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              <AlertCircle className="size-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="sub-name"
              className="text-sm font-medium text-slate-700"
            >
              Name
            </label>
            <Input
              id="sub-name"
              placeholder="e.g. Netflix, GitHub Copilot"
              value={formData.name}
              onChange={(e) => handleFieldChange("name", e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              className="h-9"
            />
            <FieldError message={fieldErrors.name} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="sub-category"
                className="text-sm font-medium text-slate-700"
              >
                Category
              </label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleFieldChange("category", value)}
              >
                <SelectTrigger
                  id="sub-category"
                  aria-invalid={Boolean(fieldErrors.category)}
                  className="h-9 w-full"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={fieldErrors.category} />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sub-amount"
                className="text-sm font-medium text-slate-700"
              >
                Amount (USD)
              </label>
              <Input
                id="sub-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="15.99"
                value={formData.amount}
                onChange={(e) => handleFieldChange("amount", e.target.value)}
                aria-invalid={Boolean(fieldErrors.amount)}
                className="h-9"
              />
              <FieldError message={fieldErrors.amount} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="sub-cycle"
                className="text-sm font-medium text-slate-700"
              >
                Billing Cycle
              </label>
              <Select
                value={formData.billingCycle}
                onValueChange={(value) =>
                  handleFieldChange("billingCycle", value)
                }
              >
                <SelectTrigger
                  id="sub-cycle"
                  aria-invalid={Boolean(fieldErrors.billingCycle)}
                  className="h-9 w-full"
                >
                  <SelectValue placeholder="Select billing cycle" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {BILLING_CYCLES.map((cycle) => (
                    <SelectItem key={cycle.value} value={cycle.value}>
                      {cycle.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={fieldErrors.billingCycle} />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sub-next-date"
                className="text-sm font-medium text-slate-700"
              >
                Next Billing Date
              </label>
              <Input
                id="sub-next-date"
                type="date"
                value={formData.nextBillingDate}
                onChange={(e) =>
                  handleFieldChange("nextBillingDate", e.target.value)
                }
                aria-invalid={Boolean(fieldErrors.nextBillingDate)}
                className="h-9"
              />
              <FieldError message={fieldErrors.nextBillingDate} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sub-status"
              className="text-sm font-medium text-slate-700"
            >
              Status
            </label>
            <Select
              value={formData.status}
              onValueChange={(value) => handleFieldChange("status", value)}
            >
              <SelectTrigger
                id="sub-status"
                aria-invalid={Boolean(fieldErrors.status)}
                className="h-9 w-full"
              >
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent position="popper">
                {STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={fieldErrors.status} />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sub-notes"
              className="text-sm font-medium text-slate-700"
            >
              Notes <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="sub-notes"
              rows={2}
              maxLength={200}
              placeholder="Plan details, shared seats, or cancellation reminder..."
              value={formData.notes}
              onChange={(e) => handleFieldChange("notes", e.target.value)}
              aria-invalid={Boolean(fieldErrors.notes)}
              className={cn(
                "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
              )}
            />
            <FieldError message={fieldErrors.notes} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Subscription"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
