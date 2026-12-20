import Subscription from "../models/Subscription.js";
import { AppError } from "../middleware/errorHandler.js";

const SORT_OPTIONS = {
  nextBillingDate: { nextBillingDate: 1, _id: 1 },
  "-amount": { amount: -1, _id: 1 },
  amount: { amount: 1, _id: 1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const roundCurrency = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/**
 * Advance nextBillingDate by one billing cycle in UTC with month-end clamping
 * so dates like Jan 31 roll cleanly to Feb 28/29 instead of overflowing into March.
 */
export const calculateNextBillingDate = (currentDate, billingCycle) => {
  const date = new Date(currentDate);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  let targetYear = year;
  let targetMonth = month;

  if (billingCycle === "monthly") {
    const rawMonth = month + 1;
    targetYear = year + Math.floor(rawMonth / 12);
    targetMonth = rawMonth % 12;
  } else if (billingCycle === "yearly") {
    targetYear = year + 1;
  } else {
    throw new AppError("Invalid billing cycle", 400, "VALIDATION_ERROR", {
      billingCycle: "Billing cycle must be monthly or yearly",
    });
  }

  const maxDayInTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0)
  ).getUTCDate();
  const clampedDay = Math.min(day, maxDayInTargetMonth);

  return new Date(Date.UTC(targetYear, targetMonth, clampedDay));
};

export const listSubscriptions = async ({
  status,
  category,
  search,
  sort = "nextBillingDate",
} = {}) => {
  const filter = {};

  if (typeof status === "string" && status.trim() && status.toLowerCase() !== "all") {
    filter.status = status.trim();
  }

  if (typeof category === "string" && category.trim() && category.toLowerCase() !== "all") {
    filter.category = category.trim();
  }

  if (typeof search === "string" && search.trim() !== "") {
    filter.name = {
      $regex: escapeRegex(search.trim()),
      $options: "i",
    };
  }

  const sortOption = SORT_OPTIONS[sort] || SORT_OPTIONS.nextBillingDate;

  return Subscription.find(filter).sort(sortOption);
};

export const getSubscriptionById = async (id) => {
  const subscription = await Subscription.findById(id);
  if (!subscription) {
    throw new AppError("Subscription not found", 404, "NOT_FOUND");
  }
  return subscription;
};

export const getSpendSummary = async (referenceDate = new Date()) => {
  const startOfTodayUtc = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate(),
      0,
      0,
      0,
      0
    )
  );
  const sevenDaysEndUtc = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate() + 7,
      23,
      59,
      59,
      999
    )
  );

  const [summary] = await Subscription.aggregate([
    { $match: { status: "active" } },
    {
      $group: {
        _id: null,
        monthlyBurn: {
          $sum: {
            $cond: [
              { $eq: ["$billingCycle", "monthly"] },
              "$amount",
              { $divide: ["$amount", 12] },
            ],
          },
        },
        yearlyProjection: {
          $sum: {
            $cond: [
              { $eq: ["$billingCycle", "monthly"] },
              { $multiply: ["$amount", 12] },
              "$amount",
            ],
          },
        },
        activeCount: { $sum: 1 },
        dueSoonCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $gte: ["$nextBillingDate", startOfTodayUtc] },
                  { $lte: ["$nextBillingDate", sevenDaysEndUtc] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  if (!summary) {
    return {
      monthlyBurn: 0,
      yearlyProjection: 0,
      activeCount: 0,
      dueSoonCount: 0,
    };
  }

  return {
    monthlyBurn: roundCurrency(summary.monthlyBurn),
    yearlyProjection: roundCurrency(summary.yearlyProjection),
    activeCount: summary.activeCount,
    dueSoonCount: summary.dueSoonCount,
  };
};

export const createSubscription = async (payload) => {
  return Subscription.create(payload);
};

export const updateSubscription = async (id, updates) => {
  const subscription = await Subscription.findByIdAndUpdate(id, updates, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "NOT_FOUND");
  }

  return subscription;
};

export const renewSubscription = async (id) => {
  const subscription = await Subscription.findById(id);
  if (!subscription) {
    throw new AppError("Subscription not found", 404, "NOT_FOUND");
  }

  if (subscription.status === "cancelled") {
    throw new AppError(
      "Cannot renew a cancelled subscription",
      400,
      "INVALID_STATUS"
    );
  }

  subscription.nextBillingDate = calculateNextBillingDate(
    subscription.nextBillingDate,
    subscription.billingCycle
  );

  await subscription.save();
  return subscription;
};

export const deleteSubscription = async (id) => {
  const subscription = await Subscription.findByIdAndDelete(id);
  if (!subscription) {
    throw new AppError("Subscription not found", 404, "NOT_FOUND");
  }

  return { id: subscription._id.toString() };
};
