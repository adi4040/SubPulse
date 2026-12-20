import app from "../src/app.js";
import request from "supertest";

const server = request(app);

describe("GET /api/health", () => {
  it("returns 200 with success: true", async () => {
    const response = await server.get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("ok");
  });
});
