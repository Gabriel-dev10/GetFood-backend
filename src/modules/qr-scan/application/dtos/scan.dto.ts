import { z } from 'zod';

export const scanSchema = z.object({
  codigoQR: z
    .string()
    .min(10)
    .max(500)
    .regex(/^[A-Za-z0-9-]+$/),
});

export type ScanDto = z.infer<typeof scanSchema>;
