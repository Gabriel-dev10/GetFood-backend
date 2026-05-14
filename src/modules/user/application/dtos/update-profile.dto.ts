import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Nome muito curto').max(100, 'Nome muito longo'),
  email: z.string().email('Email inválido'),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
