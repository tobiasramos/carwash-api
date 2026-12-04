import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { app } from "../app";
import { prisma } from "../config/prisma";
import { registerAndLogin, resetDatabase } from "./helpers/testHelpers";

describe("Vehicles routes", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("blocks unauthenticated access to vehicles", async () => {
    const res = await request(app).get("/vehicles");
    expect([401, 403]).toContain(res.status);
  });

  it("creates and lists vehicles for the authenticated user", async () => {
    const { token } = await registerAndLogin();

    const createRes = await request(app)
      .post("/vehicles")
      .set("Authorization", `Bearer ${token}`)
      .send({
        plate: "ABC1D23",
        model: "Civic",
        brand: "Honda",
        color: "Preto",
        type: "CAR_SEDAN",
      });

    expect([200, 201]).toContain(createRes.status);

    const listRes = await request(app)
      .get("/vehicles")
      .set("Authorization", `Bearer ${token}`);

    expect(listRes.status).toBe(200);
  });
});
