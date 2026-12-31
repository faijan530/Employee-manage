import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/forms/Input';
import PasswordInput from '@/components/forms/PasswordInput';
import Select from '@/components/forms/Select';
import { ROLE_OPTIONS } from '@/constants/roles';
import { getTodayIso } from '@/utils/dateUtils';
import { applyServerValidationErrors } from '@/utils/errorUtils';
import { createEmployeeSchema, updateEmployeeSchema } from '@/validations/employeeSchema';
import '@/styles/components/employeeForm.css';

function EmployeeForm({
  mode = 'create',
  initialValues = null,
  departments = [],
  managers = [],
  submitting = false,
  formError = '',
  onSubmit,
  onCancel,
}) {
  const isEdit = mode === 'edit';
  const schema = isEdit ? updateEmployeeSchema : createEmployeeSchema;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: isEdit
      ? {
          firstName: initialValues?.firstName || '',
          lastName: initialValues?.lastName || '',
          phone: initialValues?.phone || '',
          designation: initialValues?.designation || '',
          role: initialValues?.role || 'EMPLOYEE',
          departmentId: initialValues?.departmentId ? String(initialValues.departmentId) : '',
          managerId: initialValues?.managerId ? String(initialValues.managerId) : '',
        }
      : {
          employeeCode: '',
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          phone: '',
          designation: '',
          joinDate: getTodayIso(),
          role: 'EMPLOYEE',
          departmentId: '',
          managerId: '',
        },
  });

  useEffect(() => {
    if (isEdit && initialValues) {
      reset({
        firstName: initialValues.firstName || '',
        lastName: initialValues.lastName || '',
        phone: initialValues.phone || '',
        designation: initialValues.designation || '',
        role: initialValues.role || 'EMPLOYEE',
        departmentId: initialValues.departmentId ? String(initialValues.departmentId) : '',
        managerId: initialValues.managerId ? String(initialValues.managerId) : '',
      });
    }
  }, [isEdit, initialValues, reset]);

  const departmentOptions = departments.map((d) => ({ value: String(d.id), label: d.name }));
  const managerOptions = [
    { value: '', label: 'No reporting manager' },
    ...managers.map((m) => ({
      value: String(m.id),
      label: `${m.firstName} ${m.lastName} (${m.employeeCode})`,
    })),
  ];

  const handleFormSubmit = async (values) => {
    const payload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      phone: values.phone?.trim() || null,
      designation: values.designation.trim(),
      role: values.role,
      departmentId: Number(values.departmentId),
      managerId: values.managerId ? Number(values.managerId) : null,
    };

    if (!isEdit) {
      payload.employeeCode = values.employeeCode.trim();
      payload.email = values.email.trim();
      payload.password = values.password;
      payload.joinDate = values.joinDate;
    }

    try {
      await onSubmit(payload);
    } catch (error) {
      applyServerValidationErrors(error, setError);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="employee-form" noValidate>
      {formError && (
        <div className="employee-form__alert" role="alert">
          {formError}
        </div>
      )}

      <Card title="Personal Information">
        <div className="employee-form__grid">
          <Input
            label="First Name"
            required
            placeholder="e.g. Rohan"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last Name"
            required
            placeholder="e.g. Verma"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
          <Input
            label="Phone Number"
            placeholder="Optional phone number"
            error={errors.phone?.message}
            {...register('phone')}
          />
          {!isEdit ? (
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="rohan@company.com"
              error={errors.email?.message}
              {...register('email')}
            />
          ) : (
            <Input label="Email Address" value={initialValues?.email || ''} readOnly disabled />
          )}
        </div>
      </Card>

      <Card title="Employment & Reporting">
        <div className="employee-form__grid">
          {!isEdit ? (
            <Input
              label="Employee Code"
              required
              placeholder="e.g. EMP-1002"
              error={errors.employeeCode?.message}
              {...register('employeeCode')}
            />
          ) : (
            <Input label="Employee Code" value={initialValues?.employeeCode || ''} readOnly disabled />
          )}
          <Input
            label="Designation"
            required
            placeholder="e.g. Software Engineer"
            error={errors.designation?.message}
            {...register('designation')}
          />
          {!isEdit ? (
            <Input
              label="Joining Date"
              type="date"
              required
              error={errors.joinDate?.message}
              {...register('joinDate')}
            />
          ) : (
            <Input label="Joining Date" value={initialValues?.joinDate || ''} readOnly disabled />
          )}
          <Select
            label="Department"
            required
            placeholder="Select department"
            options={departmentOptions}
            error={errors.departmentId?.message}
            {...register('departmentId')}
          />
          <Select
            label="Reporting Manager"
            options={managerOptions}
            helperText="Only active Managers or Admins can be assigned."
            error={errors.managerId?.message}
            {...register('managerId')}
          />
        </div>
      </Card>

      <Card title="Account & Access">
        <div className="employee-form__grid">
          <Select
            label="Role"
            required
            options={ROLE_OPTIONS}
            error={errors.role?.message}
            {...register('role')}
          />
          {!isEdit && (
            <PasswordInput
              label="Initial Password"
              required
              helperText="Minimum 6 characters."
              error={errors.password?.message}
              {...register('password')}
            />
          )}
        </div>
      </Card>

      <div className="employee-form__actions">
        <Button variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={submitting}>
          {isEdit ? 'Save Changes' : 'Create Employee'}
        </Button>
      </div>
    </form>
  );
}

export default EmployeeForm;
