import { z } from 'zod';
import { BusinessError } from './errors';
export const bookInputSchema = z.object({
  id: z.string().min(1), title: z.string().min(1), author: z.string().min(1), isbn: z.string().min(1),
  totalCopies: z.number().int().positive(), availableCopies: z.number().int().nonnegative().optional(),
}).refine((v) => (v.availableCopies ?? v.totalCopies) <= v.totalCopies, { message: 'availableCopies > totalCopies' });
export const readerInputSchema = z.object({ id: z.string().min(1), name: z.string().min(1), contact: z.string().min(1) });
export function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const r = schema.safeParse(input);
  if (!r.success) throw new BusinessError('INVALID_INPUT', r.error.issues.map((i) => i.message).join('; '));
  return r.data;
}
