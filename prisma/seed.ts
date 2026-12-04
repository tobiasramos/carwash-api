// @ts-nocheck

import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Criar o Administrador padrão
  const hashedPassword = await bcrypt.hash("123456", 8);

  const admin = await prisma.user.upsert({
    where: { email: "admin@lavarapido.com" },
    update: {},
    create: {
      name: "Gerente Admin",
      email: "admin@lavarapido.com",
      password: hashedPassword,
      phone: "11999999999",
      role: "ADMIN",
    },
  });

  console.log({ admin });

  // 2. Criar Serviços Base para cada Tipo de Veículo
  const services = [
    // Motos <= 300cc
    {
      name: "Lavagem Simples (Moto Baixa)",
      description: "🚿 Ducha e secagem rápida",
      price: 30.0,
      durationMin: 20,
      vehicleType: "MOTO_LOW",
    },
    // Motos > 300cc
    {
      name: "Lavagem Completa (Moto Alta)",
      description: "🚿 Ducha, graxa de corrente e enceramento",
      price: 50.0,
      durationMin: 35,
      vehicleType: "MOTO_HIGH",
    },
    // Carros Hatch
    {
      name: "Lavagem Completa (Hatch)",
      description: "🧽 Externa + Aspiração interna + Pretinho",
      price: 60.0,
      durationMin: 40,
      vehicleType: "CAR_HATCH",
    },
    // Carros Sedan
    {
      name: "Lavagem Completa (Sedan)",
      description: "🧽 Externa + Aspiração interna + Pretinho",
      price: 70.0,
      durationMin: 50,
      vehicleType: "CAR_SEDAN",
    },
    // SUVs / Caminhonetes
    {
      name: "Lavagem Completa (SUV)",
      description: "🧽 Externa detalhada + Aspiração profunda + Pretinho",
      price: 90.0,
      durationMin: 60,
      vehicleType: "CAR_SUV",
    },
    // Veículos Pesados (Caminhões, Máquinas)
    {
      name: "Lavagem Pesada (Caminhão/Máquina)",
      description: "🚜 Lavagem de chassis e carroceria de grande porte",
      price: 250.0,
      durationMin: 120,
      vehicleType: "HEAVY",
    },
  ];

  for (const service of services) {
    await prisma.service.create({
      data: service,
    });
  }

  console.log("Serviços cadastrados com sucesso!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
