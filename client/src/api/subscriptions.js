const rawBaseUrl =
  import.meta.env?.VITE_API_BASE_URL || "http://localhost:5000/api";
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { status = 0, code = "API_ERROR", details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const requestJson = async (path, options = {}) => {
  const { headers = {}, ...rest } = options;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      "Unable to reach the SubPulse API server. Please ensure the backend is running.",
      { code: "NETWORK_ERROR" }
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const apiError = payload?.error || {};
    throw new ApiError(
      apiError.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        code: apiError.code || "REQUEST_FAILED",
        details: apiError.details || null,
      }
    );
  }

  return payload.data;
};

export const fetchSubscriptions = (filters = {}, { signal } = {}) => {
  const params = new URLSearchParams();

  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.search && filters.search.trim() !== "") {
    params.set("search", filters.search.trim());
  }
  if (filters.sort) {
    params.set("sort", filters.sort);
  }

  const query = params.toString();
  return requestJson(`/subscriptions${query ? `?${query}` : ""}`, { signal });
};

export const fetchSummary = ({ signal } = {}) => {
  return requestJson("/subscriptions/summary", { signal });
};

export const createSubscription = (payload) => {
  return requestJson("/subscriptions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const updateSubscription = (id, payload) => {
  return requestJson(`/subscriptions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
};

export const renewSubscription = (id) => {
  return requestJson(`/subscriptions/${id}/renew`, {
    method: "POST",
  });
};

export const deleteSubscription = (id) => {
  return requestJson(`/subscriptions/${id}`, {
    method: "DELETE",
  });
};
