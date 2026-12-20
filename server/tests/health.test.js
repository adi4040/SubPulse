import { describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";

describe("GET /api/health", () => {
  it("returns 200 with ok status", async () => {
    const response = await request(app).get("/api/health");

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, {
      success: true,
      data: {
        status: "ok",
      },
    });
  });
});
