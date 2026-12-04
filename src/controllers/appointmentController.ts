import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export class AppointmentController {
  async create(req: Request, res: Response) {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ message: "Usuário não autenticado." });
      }

      const vehicleId = String(req.body.vehicleId);
      const serviceId = String(req.body.serviceId);
      const scheduledDate = new Date(req.body.scheduledAt);
      const notes = req.body.notes ? String(req.body.notes) : undefined;

      if (Number.isNaN(scheduledDate.getTime())) {
        return res.status(400).json({ message: "Data/hora inválida." });
      }

      if (scheduledDate.getTime() <= Date.now()) {
        return res
          .status(400)
          .json({ message: "O horário do agendamento deve ser no futuro." });
      }

      const vehicle = await prisma.vehicle.findUnique({
        where: { id: vehicleId },
      });
      if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado." });
      }
      if (vehicle.userId !== userId && req.userRole !== "ADMIN") {
        return res
          .status(403)
          .json({ message: "Este veículo não pertence ao usuário logado." });
      }

      const service = await prisma.service.findUnique({
        where: { id: serviceId },
      });
      if (!service) {
        return res.status(404).json({ message: "Serviço não encontrado." });
      }
      if (service.vehicleType !== vehicle.type) {
        return res.status(400).json({
          message: `Serviço incompatível com o veículo (${vehicle.type}). Serviço indicado para: ${service.vehicleType}.`,
        });
      }

      const newStart = scheduledDate.getTime();
      const newEnd = newStart + service.durationMin * 60 * 1000;

      const existingAppointments = await prisma.appointment.findMany({
        where: {
          status: { notIn: ["CANCELLED"] },
        },
        include: { service: true },
      });

      const hasConflict = existingAppointments.some((appt) => {
        const existingStart = new Date(appt.date).getTime();
        const existingDuration = appt.service?.durationMin ?? 30;
        const existingEnd = existingStart + existingDuration * 60 * 1000;
        return newStart < existingEnd && newEnd > existingStart;
      });

      if (hasConflict) {
        return res.status(409).json({
          message:
            "Já existe um agendamento conflitante nesse intervalo de horário.",
        });
      }

      const endTime = new Date(
        scheduledDate.getTime() + service.durationMin * 60 * 1000,
      );

      const appointment = await prisma.appointment.create({
        data: {
          userId: vehicle.userId,
          vehicleId: vehicle.id,
          serviceId: service.id,
          date: scheduledDate,
          endTime,
          status: "PENDING",
        },
        include: {
          vehicle: true,
          service: true,
        },
      });

      return res.status(201).json({
        message: "Agendamento criado com sucesso!",
        appointment,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao criar agendamento." });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ message: "Usuário não autenticado." });
      }

      const isAdmin = req.userRole === "ADMIN";

      const appointments = await prisma.appointment.findMany({
        where: isAdmin ? undefined : { userId },
        include: {
          user: {
            select: { id: true, name: true, email: true, phone: true },
          },
          vehicle: true,
          service: true,
        },
        orderBy: { date: "asc" },
      });

      return res.json(appointments);
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao listar agendamentos." });
    }
  }

  async updateStatus(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const status = String(req.body.status);
      const userId = req.userId;

      if (!userId) {
        return res.status(401).json({ message: "Usuário não autenticado." });
      }

      const appointment = await prisma.appointment.findUnique({
        where: { id },
      });
      if (!appointment) {
        return res.status(404).json({ message: "Agendamento não encontrado." });
      }

      const isAdmin = req.userRole === "ADMIN";
      const isOwner = appointment.userId === userId;

      if (!isAdmin && !isOwner) {
        return res.status(403).json({
          message: "Você não tem permissão para alterar este agendamento.",
        });
      }

      if (!isAdmin && status !== "CANCELLED") {
        return res.status(403).json({
          message:
            "Clientes só podem alterar o status do próprio agendamento para CANCELLED.",
        });
      }

      const updated = await prisma.appointment.update({
        where: { id },
        data: { status },
        include: {
          vehicle: true,
          service: true,
        },
      });

      return res.json({
        message: "Status do agendamento atualizado com sucesso!",
        appointment: updated,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erro interno ao atualizar status do agendamento." });
    }
  }
}
