import { z } from 'zod';

export const createServiceSchema = z.object({
  name: z.string({ error: "O nome do serviço é obrigatório" }).min(3, "Mínimo de 3 caracteres"),
  description: z.string({ error: "A descrição é obrigatória" }).min(5, "Mínimo de 5 caracteres"),
  price: z.number({ error: "O preço deve ser um número" }).positive("O preço deve ser maior que zero"),
  durationMin: z.number({ error: "A duração deve ser um número em minutos" }).int().positive(),
  vehicleType: z.enum(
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