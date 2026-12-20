import { useState } from "react";
import { Activity, Plus } from "lucide-react";
import { FilterBar } from "@/components/FilterBar";
import { KpiCards } from "@/components/KpiCards";
import { SubscriptionList } from "@/components/SubscriptionList";
import { SubscriptionModal } from "@/components/SubscriptionModal";
import { Button } from "@/components/ui/button";
import { DEFAULT_FILTERS, useSubscriptions } from "@/hooks/useSubscriptions";

function App() {
  const {
    subscriptions,
    summary,
    filters,
    loading,
    error,
    busyId,
    updateFilter,
    resetFilters,
    clearError,
    addSubscription,
    editSubscription,
    renewItem,
    togglePauseItem,
    removeItem,
  } = useSubscriptions();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);

  const hasActiveFilters =
    filters.search !== DEFAULT_FILTERS.search ||
    filters.status !== DEFAULT_FILTERS.status ||
    filters.category !== DEFAULT_FILTERS.category ||
    filters.sort !== DEFAULT_FILTERS.sort;

  const handleOpenCreate = () => {
    setEditingSubscription(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (subscription) => {
    setEditingSubscription(subscription);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingSubscription(null);
  };

  const handleModalSubmit = async (payload) => {
    if (editingSubscription) {
      await editSubscription(editingSubscription._id, payload);
    } else {
      await addSubscription(payload);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Activity className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                SubPulse
              </h1>
              <p className="text-sm text-slate-500">
                Subscription &amp; Burn-Rate Tracker
              </p>
            </div>
          </div>

          <Button
            type="button"
            onClick={handleOpenCreate}
            className="h-9 bg-indigo-600 px-4 text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Subscription
          </Button>
        </header>

        <KpiCards summary={summary} loading={loading && subscriptions.length === 0} />

        <FilterBar filters={filters} onFilterChange={updateFilter} />

        <SubscriptionList
          subscriptions={subscriptions}
          loading={loading}
          error={error}
          busyId={busyId}
          hasActiveFilters={hasActiveFilters}
          onDismissError={clearError}
          onResetFilters={resetFilters}
          onAddClick={handleOpenCreate}
          onEditClick={handleOpenEdit}
          onRenew={renewItem}
          onTogglePause={togglePauseItem}
          onDelete={removeItem}
        />

        <SubscriptionModal
          open={modalOpen}
          subscription={editingSubscription}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
        />
      </div>
    </div>
  );
}

export default App;
