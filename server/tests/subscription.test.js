import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import Subscription from "../src/models/Subscription.js";
import { calculateNextBillingDate } from "../src/services/subscriptionService.js";

const TEST_DB_URI =
  process.env.MONGODB_TEST_URI || "mongodb://127.0.0.1:27017/subpulse_test";

const isoDateOffsetDays = (offsetDays) => {
  const now = new Date();
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + offsetDays
    )
  ).toISOString();
};

describe("Subscriptions API Integration & Business Logic", () => {
  before(async () => {
    await mongoose.connect(TEST_DB_URI);
  });

  beforeEach(async () => {
    await Subscription.deleteMany({});
  });

  after(async () => {
    await Subscription.deleteMany({});
    await mongoose.disconnect();
  });

  it("creates a subscription and fetches it via list and detail endpoints", async () => {
    const payload = {
      name: "  Netflix  ",
      category: "Streaming",
      amount: 15.99,
      billingCycle: "monthly",
      nextBillingDate: "2026-06-15",
      notes: "  Family 4K plan  ",
    };

    const createRes = await request(app)
      .post("/api/subscriptions")
      .send(payload);

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    assert.equal(createRes.body.data.name, "Netflix");
    assert.equal(createRes.body.data.category, "Streaming");
    assert.equal(createRes.body.data.amount, 15.99);
    assert.equal(createRes.body.data.billingCycle, "monthly");
    assert.equal(createRes.body.data.status, "active");
    assert.equal(createRes.body.data.notes, "Family 4K plan");
    assert.ok(createRes.body.data._id);

    const listRes = await request(app).get("/api/subscriptions");
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.success, true);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0]._id, createRes.body.data._id);

    const detailRes = await request(app).get(
      `/api/subscriptions/${createRes.body.data._id}`
    );
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.success, true);
    assert.equal(detailRes.body.data.name, "Netflix");
  });

  it("returns 400 with field-level details on validation failure", async () => {
    const negativeAmountRes = await request(app)
      .post("/api/subscriptions")
      .send({
        name: "Bad Amount Sub",
        category: "SaaS",
        amount: -5,
        billingCycle: "monthly",
        nextBillingDate: "2026-05-01",
      });

    assert.equal(negativeAmountRes.status, 400);
    assert.equal(negativeAmountRes.body.success, false);
    assert.equal(negativeAmountRes.body.error.code, "VALIDATION_ERROR");
    assert.ok(negativeAmountRes.body.error.details.amount);

    const missingFieldsRes = await request(app)
      .post("/api/subscriptions")
      .send({
        category: "InvalidCat",
        amount: 0,
        billingCycle: "weekly",
        nextBillingDate: "2026-02-31",
      });

    assert.equal(missingFieldsRes.status, 400);
    assert.equal(missingFieldsRes.body.success, false);
    assert.equal(missingFieldsRes.body.error.code, "VALIDATION_ERROR");
    assert.ok(missingFieldsRes.body.error.details.name);
    assert.ok(missingFieldsRes.body.error.details.category);
    assert.ok(missingFieldsRes.body.error.details.amount);
    assert.ok(missingFieldsRes.body.error.details.billingCycle);
    assert.ok(missingFieldsRes.body.error.details.nextBillingDate);
  });

  it("returns 400 for malformed IDs and 404 for non-existent valid ObjectIds", async () => {
    const malformedIds = ["not-an-id", "invalid-id12"];
    for (const badId of malformedIds) {
      const getRes = await request(app).get(`/api/subscriptions/${badId}`);
      assert.equal(getRes.status, 400);
      assert.equal(getRes.body.error.code, "INVALID_ID");

      const patchRes = await request(app)
        .patch(`/api/subscriptions/${badId}`)
        .send({ status: "paused" });
      assert.equal(patchRes.status, 400);
      assert.equal(patchRes.body.error.code, "INVALID_ID");

      const renewRes = await request(app).post(
        `/api/subscriptions/${badId}/renew`
      );
      assert.equal(renewRes.status, 400);
      assert.equal(renewRes.body.error.code, "INVALID_ID");

      const deleteRes = await request(app).delete(
        `/api/subscriptions/${badId}`
      );
      assert.equal(deleteRes.status, 400);
      assert.equal(deleteRes.body.error.code, "INVALID_ID");
    }

    const missingId = new mongoose.Types.ObjectId().toString();

    const getMissing = await request(app).get(
      `/api/subscriptions/${missingId}`
    );
    assert.equal(getMissing.status, 404);
    assert.equal(getMissing.body.error.code, "NOT_FOUND");

    const patchMissing = await request(app)
      .patch(`/api/subscriptions/${missingId}`)
      .send({ status: "paused" });
    assert.equal(patchMissing.status, 404);
    assert.equal(patchMissing.body.error.code, "NOT_FOUND");

    const renewMissing = await request(app).post(
      `/api/subscriptions/${missingId}/renew`
    );
    assert.equal(renewMissing.status, 404);
    assert.equal(renewMissing.body.error.code, "NOT_FOUND");

    const deleteMissing = await request(app).delete(
      `/api/subscriptions/${missingId}`
    );
    assert.equal(deleteMissing.status, 404);
    assert.equal(deleteMissing.body.error.code, "NOT_FOUND");
  });

  it("calculates summary accurately using active subscriptions only", async () => {
    const emptySummaryRes = await request(app).get(
      "/api/subscriptions/summary"
    );
    assert.equal(emptySummaryRes.status, 200);
    assert.deepEqual(emptySummaryRes.body.data, {
      monthlyBurn: 0,
      yearlyProjection: 0,
      activeCount: 0,
      dueSoonCount: 0,
    });

    await Subscription.insertMany([
      {
        name: "Active Monthly",
        category: "Streaming",
        amount: 10,
        billingCycle: "monthly",
        nextBillingDate: isoDateOffsetDays(2),
        status: "active",
      },
      {
        name: "Active Yearly",
        category: "Cloud",
        amount: 120,
        billingCycle: "yearly",
        nextBillingDate: isoDateOffsetDays(20),
        status: "active",
      },
      {
        name: "Paused Monthly",
        category: "Fitness",
        amount: 50,
        billingCycle: "monthly",
        nextBillingDate: isoDateOffsetDays(1),
        status: "paused",
      },
      {
        name: "Cancelled Monthly",
        category: "SaaS",
        amount: 30,
        billingCycle: "monthly",
        nextBillingDate: isoDateOffsetDays(0),
        status: "cancelled",
      },
    ]);

    const summaryRes = await request(app).get("/api/subscriptions/summary");
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.success, true);
    assert.deepEqual(summaryRes.body.data, {
      monthlyBurn: 20,
      yearlyProjection: 240,
      activeCount: 2,
      dueSoonCount: 1,
    });
  });

  it("rolls forward renewal dates with UTC month-end clamping and blocks cancelled renewals", async () => {
    const jan31Res = await request(app).post("/api/subscriptions").send({
      name: "Month-End Monthly",
      category: "SaaS",
      amount: 20,
      billingCycle: "monthly",
      nextBillingDate: "2026-01-31",
    });
    assert.equal(jan31Res.status, 201);

    const renewJanRes = await request(app).post(
      `/api/subscriptions/${jan31Res.body.data._id}/renew`
    );
    assert.equal(renewJanRes.status, 200);
    assert.equal(
      renewJanRes.body.data.nextBillingDate.slice(0, 10),
      "2026-02-28"
    );

    const leapYearRes = await request(app).post("/api/subscriptions").send({
      name: "Leap Day Yearly",
      category: "Cloud",
      amount: 99,
      billingCycle: "yearly",
      nextBillingDate: "2024-02-29",
    });
    assert.equal(leapYearRes.status, 201);

    const renewLeapRes = await request(app).post(
      `/api/subscriptions/${leapYearRes.body.data._id}/renew`
    );
    assert.equal(renewLeapRes.status, 200);
    assert.equal(
      renewLeapRes.body.data.nextBillingDate.slice(0, 10),
      "2025-02-28"
    );

    const cancelledRes = await request(app).post("/api/subscriptions").send({
      name: "Cancelled Sub",
      category: "Other",
      amount: 12,
      billingCycle: "monthly",
      nextBillingDate: "2026-01-15",
      status: "cancelled",
    });
    assert.equal(cancelledRes.status, 201);

    const renewCancelledRes = await request(app).post(
      `/api/subscriptions/${cancelledRes.body.data._id}/renew`
    );
    assert.equal(renewCancelledRes.status, 400);
    assert.equal(renewCancelledRes.body.error.code, "INVALID_STATUS");
    assert.equal(
      renewCancelledRes.body.error.message,
      "Cannot renew a cancelled subscription"
    );
  });

  it("supports filtering, regex-escaped search, sorting, partial updates, and deletion", async () => {
    const items = await Subscription.insertMany([
      {
        name: "C++ Cloud (Pro)",
        category: "Cloud",
        amount: 40,
        billingCycle: "monthly",
        nextBillingDate: "2026-05-10",
        status: "active",
      },
      {
        name: "Gym Membership",
        category: "Fitness",
        amount: 25,
        billingCycle: "monthly",
        nextBillingDate: "2026-05-01",
        status: "paused",
      },
      {
        name: "Spotify Duo",
        category: "Streaming",
        amount: 14.99,
        billingCycle: "monthly",
        nextBillingDate: "2026-05-20",
        status: "active",
      },
    ]);

    const searchRes = await request(app).get(
      `/api/subscriptions?search=${encodeURIComponent("c++ cloud (")}`
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.length, 1);
    assert.equal(searchRes.body.data[0].name, "C++ Cloud (Pro)");

    const filterSortRes = await request(app).get(
      "/api/subscriptions?status=active&sort=-amount"
    );
    assert.equal(filterSortRes.status, 200);
    assert.deepEqual(
      filterSortRes.body.data.map((s) => s.name),
      ["C++ Cloud (Pro)", "Spotify Duo"]
    );

    const targetId = items[1]._id.toString();
    const patchRes = await request(app)
      .patch(`/api/subscriptions/${targetId}`)
      .send({ status: "active", amount: 30 });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.status, "active");
    assert.equal(patchRes.body.data.amount, 30);

    const badPatchRes = await request(app)
      .patch(`/api/subscriptions/${targetId}`)
      .send({ amount: -10 });
    assert.equal(badPatchRes.status, 400);
    assert.ok(badPatchRes.body.error.details.amount);

    const deleteRes = await request(app).delete(
      `/api/subscriptions/${targetId}`
    );
    assert.equal(deleteRes.status, 200);
    assert.deepEqual(deleteRes.body, {
      success: true,
      data: { id: targetId },
    });

    const afterDeleteRes = await request(app).get(
      `/api/subscriptions/${targetId}`
    );
    assert.equal(afterDeleteRes.status, 404);
  });

  it("handles year rollover and leap-year February clamping in calculateNextBillingDate", () => {
    const decToJan = calculateNextBillingDate("2026-12-31T00:00:00.000Z", "monthly");
    assert.equal(decToJan.toISOString().slice(0, 10), "2027-01-31");

    const janToLeapFeb = calculateNextBillingDate("2024-01-31T00:00:00.000Z", "monthly");
    assert.equal(janToLeapFeb.toISOString().slice(0, 10), "2024-02-29");
  });
});
