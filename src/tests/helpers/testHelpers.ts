import request from "supertest";
import { app } from "../../app";
import { prisma } from "../../config/prisma";

export async function resetDatabase() {
  await prisma.appointment.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();
}

export async function registerAndLogin(overrides?: {
  name?: string;
  phone?: string;
  email?: string;
  password?: string;
}) {
  const user = {
    name: overrides?.name ?? "Cliente Teste",
    phone: overrides?.phone ?? "11999998888",
    email: overrides?.email ?? `cliente.${Date.now()}@example.com`,
    password: overrides?.password ?? "Password123!",
  };

  await request(app).post("/auth/register").send(user);
  const loginRes = await request(app).post("/auth/login").send({
    email: user.email,
    password: user.password,
  });

  const token: string = loginRes.body.token || loginRes.body.accessToken;
  return { user, token, loginRes };
}
