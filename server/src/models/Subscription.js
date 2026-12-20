import mongoose from "mongoose";

export const SUBSCRIPTION_CATEGORIES = [
  "Streaming",
  "SaaS",
  "Cloud",
  "Fitness",
  "Other",
];

export const BILLING_CYCLES = ["monthly", "yearly"];

export const SUBSCRIPTION_STATUSES = ["active", "paused", "cancelled"];

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [1, "Name must be at least 1 character"],
      maxlength: [80, "Name must be at most 80 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: SUBSCRIPTION_CATEGORIES,
        message: `Category must be one of: ${SUBSCRIPTION_CATEGORIES.join(", ")}`,
      },
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
      max: [100000, "Amount must not exceed 100000"],
    },
    billingCycle: {
      type: String,
      required: [true, "Billing cycle is required"],
      enum: {
        values: BILLING_CYCLES,
        message: `Billing cycle must be one of: ${BILLING_CYCLES.join(", ")}`,
      },
    },
    nextBillingDate: {
      type: Date,
      required: [true, "Next billing date is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: {
        values: SUBSCRIPTION_STATUSES,
        message: `Status must be one of: ${SUBSCRIPTION_STATUSES.join(", ")}`,
      },
      default: "active",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, "Notes must be at most 200 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "subscriptions",
  }
);

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
