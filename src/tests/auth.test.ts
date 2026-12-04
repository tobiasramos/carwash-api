import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { execSync } from "node:child_process";
import { app } from "../app";
import { prisma } from "../config/prisma";

describe("Auth routes", () => {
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

it("registers a new user and logs in with valid credentials", async () => {
const userPayload = {
  name: "Lucas Silva",
  phone: "11999999999",
  email: "lucas@example.com",
  password: "Password123!",
};

const registerRes = await request(app).post("/auth/register").send(userPayload);
expect([200, 201]).toContain(registerRes.status);

const loginRes = await request(app).post("/auth/login").send({
  email: userPayload.email,
  password: userPayload.password,
});
expect(loginRes.status).toBe(200);
expect(loginRes.body.token || loginRes.body.accessToken).toBeTruthy();
});

it("rejects duplicate email registration", async () => {
const userPayload = {
  name: "Ana Costa",
  phone: "11988888888",
  email: "ana@example.com",
  password: "Password123!",
};

await request(app).post("/auth/register").send(userPayload);
const duplicateRes = await request(app).post("/auth/register").send(userPayload);

expect([400, 409]).toContain(duplicateRes.status);
});

it("rejects login with wrong password", async () => {
const userPayload = {
  name: "Pedro Lima",
  phone: "11977777777",
  email: "pedro@example.com",
  password: "Password123!",
};

await request(app).post("/auth/register").send(userPayload);
const invalidLoginRes = await request(app).post("/auth/login").send({
  email: userPayload.email,
  password: "WrongPassword!",
});

expect([400, 401]).toContain(invalidLoginRes.status);
});
});
