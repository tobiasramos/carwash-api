import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { execSync } from "node:child_process";
import { app } from "../app";
import { prisma } from "../config/prisma";

describe("Appointments and access control", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = process.env.DATABASE_URL || "file:./prisma/test.db";
    execSync("npx prisma db push --skip-generate", {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL },
    });
  });

  beforeEach(async () => {
    await prisma.appointment.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.service.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("blocks unauthenticated requests to appointments", async () => {
    const res = await request(app).get("/appointments");
    expect([401, 403]).toContain(res.status);
  });

  it("allows an authenticated user to access appointments", async () => {
    await request(app).post("/auth/register").send({
      name: "Carlos Silva",
      phone: "11999990000",
      email: "carlos@example.com",
      password: "Password123!",
    });

    const loginRes = await request(app).post("/auth/login").send({
      email: "carlos@example.com",
      password: "Password123!",
    });

    const token = loginRes.body.token || loginRes.body.accessToken;
    expect(token).toBeTruthy();

    const listRes = await request(app)
      .get("/appointments")
      .set("Authorization", `Bearer ${token}`);

    expect(listRes.status).toBe(200);
  });
});