import { useCallback, useEffect, useRef, useState } from "react";
import {
  createSubscription,
  deleteSubscription,
  fetchSubscriptions,
  fetchSummary,
  renewSubscription,
  updateSubscription,
} from "@/api/subscriptions";

export const DEFAULT_FILTERS = {
  search: "",
  status: "all",
  category: "all",
  sort: "nextBillingDate",
};

const INITIAL_SUMMARY = {
  monthlyBurn: 0,
  yearlyProjection: 0,
  activeCount: 0,
  dueSoonCount: 0,
};

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const requestSeqRef = useRef(0);

  const loadAll = useCallback(async (activeFilters, { signal } = {}) => {
    const seq = ++requestSeqRef.current;
    setLoading(true);

    try {
      const [listData, summaryData] = await Promise.all([
        fetchSubscriptions(activeFilters, { signal }),
        fetchSummary({ signal }),
      ]);

      if (seq !== requestSeqRef.current) return;
      setSubscriptions(listData);
      setSummary(summaryData);
      setError(null);
    } catch (err) {
      if (err?.name === "AbortError" || seq !== requestSeqRef.current) return;
      setError(err.message || "Failed to load subscriptions.");
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAll(filters, { signal: controller.signal });
    return () => controller.abort();
  }, [filters, loadAll]);

  const refreshData = useCallback(async () => {
    await loadAll(filters);
  }, [filters, loadAll]);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const addSubscription = useCallback(
    async (payload) => {
      const created = await createSubscription(payload);
      await loadAll(filters);
      return created;
    },
    [filters, loadAll]
  );

  const editSubscription = useCallback(
    async (id, payload) => {
      const updated = await updateSubscription(id, payload);
      await loadAll(filters);
      return updated;
    },
    [filters, loadAll]
  );

  const runRowAction = useCallback(
    async (id, actionFn, fallbackMessage) => {
      setBusyId(id);
      setError(null);
      try {
        await actionFn();
        await loadAll(filters);
      } catch (err) {
        setError(err.message || fallbackMessage);
      } finally {
        setBusyId(null);
      }
    },
    [filters, loadAll]
  );

  const renewItem = useCallback(
    (id) =>
      runRowAction(
        id,
        () => renewSubscription(id),
        "Failed to renew subscription."
      ),
    [runRowAction]
  );

  const togglePauseItem = useCallback(
    (subscription) => {
      const nextStatus =
        subscription.status === "active" ? "paused" : "active";
      return runRowAction(
        subscription._id,
        () => updateSubscription(subscription._id, { status: nextStatus }),
        "Failed to update subscription status."
      );
    },
    [runRowAction]
  );

  const removeItem = useCallback(
    (id) =>
      runRowAction(
        id,
        () => deleteSubscription(id),
        "Failed to delete subscription."
      ),
    [runRowAction]
  );

  return {
    subscriptions,
    summary,
    filters,
    loading,
    error,
    busyId,
    updateFilter,
    resetFilters,
    clearError,
    refreshData,
    addSubscription,
    editSubscription,
    renewItem,
    togglePauseItem,
    removeItem,
  };
}
