import { z } from 'zod';

export const managerAssignmentSchema = z.object({
  managerId: z.string().min(1, 'Please select a reporting manager'),
});
