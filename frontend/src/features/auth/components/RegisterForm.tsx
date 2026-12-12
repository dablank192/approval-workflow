import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthRegister } from '@/api/generated/user-register/user-register';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type RegisterFormValues, registerSchema } from '@/features/auth/schemas/auth-schemas';
import { ApiError, mapAuthUserError } from '@/lib/api-error';

export function RegisterForm() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
    },
  });

  const registerMutation = useAuthRegister();

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerMutation.mutateAsync({
        data: {
          displayName: values.displayName,
          email: values.email,
          password: values.password,
        },
      });
      navigate('/login', {
        replace: true,
        state: { registered: true },
      });
    } catch (error) {
      setServerError(mapAuthUserError('register', error));
      if (error instanceof ApiError && error.status === 406) {
        setFocus('email');
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tạo tài khoản</CardTitle>
        <CardDescription>Đăng ký để tham gia quy trình phê duyệt nội bộ.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          {serverError && (
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="register-display-name">
              Tên hiển thị <span className="text-red-700">*</span>
            </Label>
            <Input
              id="register-display-name"
              type="text"
              autoComplete="name"
              autoFocus
              placeholder="Nguyễn Văn A"
              aria-invalid={errors.displayName ? 'true' : undefined}
              aria-describedby={errors.displayName ? 'register-display-name-error' : undefined}
              {...register('displayName')}
            />
            {errors.displayName && (
              <p
                id="register-display-name-error"
                role="alert"
                className="text-xs font-medium text-red-700"
              >
                {errors.displayName.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-email">
              Email <span className="text-red-700">*</span>
            </Label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="ten@congty.vn"
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
              {...register('email')}
            />
            {errors.email && (
              <p
                id="register-email-error"
                role="alert"
                className="text-xs font-medium text-red-700"
              >
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-password">
              Mật khẩu <span className="text-red-700">*</span>
            </Label>
            <div className="relative">
              <Input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Nhập mật khẩu"
                className="pr-10"
                aria-invalid={errors.password ? 'true' : undefined}
                aria-describedby={errors.password ? 'register-password-error' : undefined}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500 transition-colors hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p
                id="register-password-error"
                role="alert"
                className="text-xs font-medium text-red-700"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
            {registerMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            {registerMutation.isPending ? 'Đang tạo tài khoản...' : 'Đăng ký'}
          </Button>
        </CardContent>

        <CardFooter className="justify-center border-t border-slate-100 pt-4 text-sm text-slate-600">
          <span>Đã có tài khoản?</span>
          <Link
            to="/login"
            className="ml-1.5 font-medium text-indigo-800 underline hover:text-indigo-950"
          >
            Đăng nhập
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
