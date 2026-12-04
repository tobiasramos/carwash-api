import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export class ServiceController {
  async list(req: Request, res: Response) {
    try {
      const vehicleType = req.query.vehicleType
        ? String(req.query.vehicleType)
        : undefined;

      const services = await prisma.service.findMany({
        where: vehicleType ? { vehicleType } : undefined,
        orderBy: { price: "asc" },
      });

      return res.json(services);
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao listar serviços." });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { name, description, price, durationMin, vehicleType } = req.body;

      const service = await prisma.service.create({
        data: {
          name,
          description,
          price,
          durationMin,
          vehicleType,
        },
      });

      return res.status(201).json({
        message: "Serviço cadastrado com sucesso!",
        service,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao cadastrar serviço." });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = String(req.params.id);

      const service = await prisma.service.findUnique({ where: { id } });
      if (!service) {
        return res.status(404).json({ message: "Serviço não encontrado." });
      }

      await prisma.service.delete({ where: { id } });

      return res.json({ message: "Serviço removido com sucesso!" });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao remover serviço." });
    }
  }
}
