import { z } from 'zod';
import { LEAVE_TYPES } from '@/constants/leave';
import { getTodayIso } from '@/utils/dateUtils';

export const createLeaveSchema = z
  .object({
    leaveType: z.enum([LEAVE_TYPES.CASUAL, LEAVE_TYPES.SICK, LEAVE_TYPES.EARNED], {
      errorMap: () => ({ message: 'Leave type is required' }),
    }),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    reason: z
      .string()
      .trim()
      .min(1, 'Reason is required')
      .max(500, 'Reason must be at most 500 characters'),
  })
  .superRefine((data, ctx) => {
    const today = getTodayIso();
    if (data.startDate && data.startDate < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['startDate'],
        message: 'Start date cannot be in the past',
      });
    }
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date cannot be before start date',
      });
    }
    if (data.startDate && data.endDate) {
      const startYear = data.startDate.slice(0, 4);
      const endYear = data.endDate.slice(0, 4);
      if (startYear !== endYear) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endDate'],
          message: 'Leave request cannot span multiple calendar years',
        });
      }
    }
  });
