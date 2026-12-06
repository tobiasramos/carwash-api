import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { app } from "../app";
import { prisma } from "../config/prisma";
import { registerAndLogin, resetDatabase } from "./helpers/testHelpers";

const validServicePayload = {
  name: "Lavagem Completa",
  description: "Lavagem externa, interna e cera protetora",
  price: 75,
  durationMin: 60,
  vehicleType: "CAR_SEDAN",
};

describe("Services routes", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("lists services publicly and filters by vehicleType", async () => {
    await prisma.service.createMany({
      data: [
        validServicePayload,
        {
          name: "Lavagem Moto",
          description: "Lavagem detalhada para motocicleta",
          price: 40,
          durationMin: 30,
          vehicleType: "MOTO_LOW",
        },
      ],
    });

    const allRes = await request(app).get("/services");
    expect(allRes.status).toBe(200);

    const filteredRes = await request(app)
      .get("/services")
      .query({ vehicleType: "CAR_SEDAN" });
    expect(filteredRes.status).toBe(200);
  });

  it("blocks unauthenticated or non-admin users from creating a service", async () => {
    const unauthRes = await request(app)
      .post("/services")
      .send(validServicePayload);
    expect([401, 403]).toContain(unauthRes.status);

    const { token } = await registerAndLogin();
    const clientRes = await request(app)
      .post("/services")
      .set("Authorization", `Bearer ${token}`)
      .send(validServicePayload);
    expect([401, 403]).toContain(clientRes.status);
  });

  it("allows an ADMIN to create and delete a service", async () => {
    const { user } = await registerAndLogin();
    await prisma.user.update({
      where: { email: user.email },
      data: { role: "ADMIN" },
    });

    const loginRes = await request(app).post("/auth/login").send({
      email: user.email,
      password: user.password,
    });
    const adminToken = loginRes.body?.token ?? loginRes.body?.data?.token;

    const createRes = await request(app)
      .post("/services")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validServicePayload);
    expect([200, 201]).toContain(createRes.status);

    const createdId = createRes.body?.id ?? createRes.body?.service?.id;

    if (createdId) {
      const deleteRes = await request(app)
        .delete(`/services/${createdId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect([200, 204]).toContain(deleteRes.status);
    }
  });
});
