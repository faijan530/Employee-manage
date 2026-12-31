import { z } from 'zod';

export const rejectLeaveSchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .min(1, 'Rejection reason is required')
    .max(500, 'Max 500 characters'),
});
