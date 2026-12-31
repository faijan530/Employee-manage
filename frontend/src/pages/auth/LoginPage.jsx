import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import Input from '@/components/forms/Input';
import PasswordInput from '@/components/forms/PasswordInput';
import { getHomeRouteForRole } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import AuthLayout from '@/layouts/AuthLayout';
import { applyServerValidationErrors } from '@/utils/errorUtils';
import { loginSchema } from '@/validations/loginSchema';
import '@/styles/pages/login.css';

function LoginPage() {
  const { login, isLoggingIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    document.title = 'Sign In · ELMS';
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    if (isLoggingIn) return;
    setAuthError('');

    try {
      const user = await login({
        email: values.email.trim(),
        password: values.password,
      });
      const fallbackRoute = getHomeRouteForRole(user.role);
      const fromPath = location.state?.from?.pathname;
      const target = fromPath && fromPath !== '/login' ? fromPath : fallbackRoute;
      navigate(target, { replace: true });
    } catch (error) {
      const status = error?.response?.status;
      if (status === 400 && applyServerValidationErrors(error, setError)) {
        return;
      }
      if (status === 401) {
        setAuthError('Invalid email or password.');
        return;
      }
      setAuthError(error?.friendlyMessage || 'Unable to sign in. Please try again.');
    }
  };

  return (
    <AuthLayout>
      <section className="login-card">
        <header className="login-card__header">
          <h2 className="login-card__title">Welcome back</h2>
          <p className="login-card__subtitle">Sign in to your workspace</p>
        </header>

        {authError && (
          <div className="login-alert" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            required
            leftIcon={<Mail size={15} />}
            error={errors.email?.message}
            {...register('email')}
          />

          <PasswordInput
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="login-form__submit">
            <Button
              type="submit"
              variant="primary"
              size="large"
              fullWidth
              loading={isLoggingIn}
            >
              Sign In
            </Button>
          </div>
        </form>
      </section>
    </AuthLayout>
  );
}

export default LoginPage;
