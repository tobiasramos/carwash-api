import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string({ error: "O nome é obrigatório" }).min(3, "O nome deve ter no mínimo 3 caracteres"),
  email: z.string({ error: "O e-mail é obrigatório" }).email("E-mail inválido"),
  password: z.string({ error: "A senha é obrigatória" }).min(6, "A senha deve ter no mínimo 6 caracteres"),
  phone: z.string({ error: "O telefone é obrigatório" }).min(10, "Telefone inválido"),
});

export const loginSchema = z.object({
  email: z.string({ error: "O e-mail é obrigatório" }).email("E-mail inválido"),
  password: z.string({ error: "A senha é obrigatória" }),
});