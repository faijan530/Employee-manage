import { z } from 'zod';
import { ROLES } from '@/constants/roles';

const baseEmployeeFields = {
  firstName: z.string().trim().min(1, 'First name is required').max(80, 'Max 80 characters'),
  lastName: z.string().trim().min(1, 'Last name is required').max(80, 'Max 80 characters'),
  phone: z.string().trim().max(20, 'Max 20 characters').optional().or(z.literal('')),
  designation: z.string().trim().min(1, 'Designation is required').max(100, 'Max 100 characters'),
  role: z.enum([ROLES.ADMIN, ROLES.MANAGER, ROLES.EMPLOYEE], {
    errorMap: () => ({ message: 'Role is required' }),
  }),
  departmentId: z.string().min(1, 'Department is required'),
  managerId: z.string().optional().or(z.literal('')),
};

export const createEmployeeSchema = z.object({
  ...baseEmployeeFields,
  employeeCode: z.string().trim().min(1, 'Employee code is required').max(30, 'Max 30 characters'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email').max(150, 'Max 150 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Max 100 characters'),
  joinDate: z.string().min(1, 'Joining date is required'),
});

export const updateEmployeeSchema = z.object({
  ...baseEmployeeFields,
});
