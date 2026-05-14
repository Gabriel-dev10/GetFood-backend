import { z } from 'zod';

export const resgatarSchema = z.object({
  recompensaId: z.number().int().positive(),
});

export type ResgatarDto = z.infer<typeof resgatarSchema>;
