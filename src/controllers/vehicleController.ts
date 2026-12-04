import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export class VehicleController {
  async create(req: Request, res: Response) {
    try {
      const { brand, model, plate, type } = req.body;
      const userId = req.userId;

      if (!userId) {
        return res.status(401).json({ message: "Usuário não autenticado." });
      }

      const normalizedPlate = String(plate).toUpperCase();

      const vehicleExists = await prisma.vehicle.findUnique({
        where: { plate: normalizedPlate },
      });
      if (vehicleExists) {
        return res
          .status(400)
          .json({ message: "Já existe um veículo cadastrado com esta placa." });
      }

      const vehicle = await prisma.vehicle.create({
        data: {
          brand,
          model,
          plate: normalizedPlate,
          type,
          userId,
        },
      });

      return res.status(201).json({
        message: "Veículo cadastrado com sucesso!",
        vehicle,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao cadastrar veículo." });
    }
  }

  async listByUser(req: Request, res: Response) {
    try {
      const userId = req.userId;

      if (!userId) {
        return res.status(401).json({ message: "Usuário não autenticado." });
      }

      const vehicles = await prisma.vehicle.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      });

      return res.json(vehicles);
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao listar veículos." });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const userId = req.userId;

      const vehicle = await prisma.vehicle.findUnique({ where: { id } });

      if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado." });
      }

      if (vehicle.userId !== userId && req.userRole !== "ADMIN") {
        return res.status(403).json({
          message: "Você não tem permissão para excluir este veículo.",
        });
      }

      await prisma.vehicle.delete({ where: { id } });

      return res.json({ message: "Veículo removido com sucesso!" });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao excluir veículo." });
    }
  }
}
