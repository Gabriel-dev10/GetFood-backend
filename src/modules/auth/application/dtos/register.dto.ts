import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Nome muito curto').max(100, 'Nome muito longo').optional(),
  email: z.string().email('Email inválido'),
  senha: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres').max(100),
  telefone: z.string().max(20, 'Telefone muito longo').optional(),
  image: z.string().url('URL de imagem inválida').nullable().optional(),
});

export type RegisterDto = z.infer<typeof registerSchema>;
