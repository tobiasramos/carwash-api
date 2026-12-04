import { z } from 'zod';

export const createAppointmentSchema = z.object({
  vehicleId: z.string({ error: "O ID do veículo é obrigatório" }).min(1, "ID do veículo inválido"),
  serviceId: z.string({ error: "O ID do serviço é obrigatório" }).min(1, "ID do serviço inválido"),
  scheduledAt: z.string({ error: "A data e hora do agendamento são obrigatórias" })
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Data/hora inválida. Use o formato ISO (ex: 2026-12-01T10:00:00.000Z)",
    }),
  notes: z.string().max(300, "Observações devem ter no máximo 300 caracteres").optional(),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(
    ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    { error: "Status de agendamento inválido" }
  ),
});