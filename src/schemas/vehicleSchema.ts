import { z } from 'zod';

export const createVehicleSchema = z.object({
  brand: z.string({ error: "A marca é obrigatória" }).min(2, "A marca deve ter pelo menos 2 caracteres"),
  model: z.string({ error: "O modelo é obrigatório" }).min(2, "O modelo deve ter pelo menos 2 caracteres"),
  plate: z.string({ error: "A placa é obrigatória" }).min(7, "Placa inválida").max(8, "Placa inválida"),
  type: z.enum(
    [
      'MOTO_LOW',
      'MOTO_HIGH',
      'CAR_HATCH',
      'CAR_SEDAN',
      'CAR_SUV',
      'HEAVY',
    ],
    {
      error: "Tipo de veículo inválido ou obrigatório",
    }
  ),
});