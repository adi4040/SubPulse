import mongoose from "mongoose";
import {
  BILLING_CYCLES,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_STATUSES,
} from "../models/Subscription.js";
import { AppError } from "./errorHandler.js";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const ISO_DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_FIELDS = [
  "name",
  "category",
  "amount",
  "billingCycle",
  "nextBillingDate",
  "status",
  "notes",
];

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

const parseValidDate = (value) => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  // Reject impossible calendar dates like "2026-02-31" that JS Date rolls forward.
  if (
    ISO_DATE_ONLY_REGEX.test(trimmed) &&
    !parsed.toISOString().startsWith(trimmed)
  ) {
    return null;
  }

  return parsed;
};

const validatePayload = ({ partial }) => {
  return (req, res, next) => {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return next(
        new AppError("Validation failed", 400, "VALIDATION_ERROR", {
          body: "Request body must be a JSON object",
        })
      );
    }

    const details = {};
    const sanitized = {};

    const shouldValidate = (field) => !partial || hasOwn(body, field);

    if (shouldValidate("name")) {
      if (typeof body.name !== "string") {
        details.name = "Name is required and must be a string";
      } else {
        const trimmed = body.name.trim();
        if (trimmed.length < 1 || trimmed.length > 80) {
          details.name = "Name must be between 1 and 80 characters";
        } else {
          sanitized.name = trimmed;
        }
      }
    }

    if (shouldValidate("category")) {
      if (!SUBSCRIPTION_CATEGORIES.includes(body.category)) {
        details.category = `Category must be one of: ${SUBSCRIPTION_CATEGORIES.join(", ")}`;
      } else {
        sanitized.category = body.category;
      }
    }

    if (shouldValidate("amount")) {
      const rawAmount = body.amount;
      const isNumericInput =
        typeof rawAmount === "number" ||
        (typeof rawAmount === "string" && rawAmount.trim() !== "");
      const parsedAmount = isNumericInput ? Number(rawAmount) : Number.NaN;

      if (!Number.isFinite(parsedAmount)) {
        details.amount = "Amount must be a valid number";
      } else if (parsedAmount < 0.01) {
        details.amount = "Amount must be greater than 0";
      } else if (parsedAmount > 100000) {
        details.amount = "Amount must not exceed 100000";
      } else {
        sanitized.amount = parsedAmount;
      }
    }

    if (shouldValidate("billingCycle")) {
      if (!BILLING_CYCLES.includes(body.billingCycle)) {
        details.billingCycle = `Billing cycle must be one of: ${BILLING_CYCLES.join(", ")}`;
      } else {
        sanitized.billingCycle = body.billingCycle;
      }
    }

    if (shouldValidate("nextBillingDate")) {
      const parsedDate = parseValidDate(body.nextBillingDate);
      if (!parsedDate) {
        details.nextBillingDate = "Next billing date must be a valid ISO date";
      } else {
        sanitized.nextBillingDate = parsedDate;
      }
    }

    if (hasOwn(body, "status") && body.status !== undefined) {
      if (!SUBSCRIPTION_STATUSES.includes(body.status)) {
        details.status = `Status must be one of: ${SUBSCRIPTION_STATUSES.join(", ")}`;
      } else {
        sanitized.status = body.status;
      }
    }

    if (hasOwn(body, "notes") && body.notes !== undefined) {
      if (typeof body.notes !== "string") {
        details.notes = "Notes must be a string";
      } else {
        const trimmedNotes = body.notes.trim();
        if (trimmedNotes.length > 200) {
          details.notes = "Notes must be at most 200 characters";
        } else {
          sanitized.notes = trimmedNotes;
        }
      }
    }

    if (partial && Object.keys(sanitized).length === 0 && Object.keys(details).length === 0) {
      const hasAnyAllowedKey = ALLOWED_FIELDS.some((field) => hasOwn(body, field));
      if (!hasAnyAllowedKey) {
        details.body = "At least one valid subscription field must be provided";
      }
    }

    if (Object.keys(details).length > 0) {
      return next(
        new AppError("Validation failed", 400, "VALIDATION_ERROR", details)
      );
    }

    req.validatedBody = sanitized;
    return next();
  };
};

export const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  if (!OBJECT_ID_REGEX.test(id) || !mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid subscription ID", 400, "INVALID_ID"));
  }
  return next();
};

export const validateCreateSubscription = validatePayload({ partial: false });
export const validateUpdateSubscription = validatePayload({ partial: true });
