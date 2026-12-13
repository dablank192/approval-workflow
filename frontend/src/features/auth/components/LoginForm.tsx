import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthLogin } from '@/api/generated/auth-login/auth-login';
import { getGetApiV1UserMeQueryKey } from '@/api/generated/current-user-get/current-user-get';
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
import { useAuthSessionFlags } from '@/features/auth/hooks/useAuthSession';
import { type LoginFormValues, loginSchema } from '@/features/auth/schemas/auth-schemas';
import { mapAuthUserError } from '@/lib/api-error';

interface LoginRouteState {
  from?: string;
  registered?: boolean;
  sessionExpired?: boolean;
}

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { clearSessionFlags } = useAuthSessionFlags();
  const routeState = (location.state as LoginRouteState | null) ?? null;

  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useAuthLogin();

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await loginMutation.mutateAsync({
        data: {
          email: values.email,
          password: values.password,
        },
      });
      clearSessionFlags();
      await queryClient.invalidateQueries({ queryKey: getGetApiV1UserMeQueryKey() });
      const target =
        routeState?.from && routeState.from !== '/login' && routeState.from !== '/register'
          ? routeState.from
          : '/';
      navigate(target, { replace: true });
    } catch (error) {
      setServerError(mapAuthUserError('login', error));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Đăng nhập</CardTitle>
        <CardDescription>Truy cập không gian làm việc và hộp thư phê duyệt.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          {routeState?.registered && !serverError && (
            <Alert variant="success">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tạo tài khoản thành công. Vui lòng đăng nhập để tiếp tục.</span>
            </Alert>
          )}

          {routeState?.sessionExpired && !serverError && (
            <Alert variant="warning">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.</span>
            </Alert>
          )}

          {serverError && (
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="login-email">
              Email <span className="text-red-700">*</span>
            </Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="ten@congty.vn"
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              {...register('email')}
            />
            {errors.email && (
              <p id="login-email-error" role="alert" className="text-xs font-medium text-red-700">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="login-password">
              Mật khẩu <span className="text-red-700">*</span>
            </Label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                className="pr-10"
                aria-invalid={errors.password ? 'true' : undefined}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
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
                id="login-password-error"
                role="alert"
                className="text-xs font-medium text-red-700"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
            {loginMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            {loginMutation.isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </CardContent>

        <CardFooter className="justify-center border-t border-slate-100 pt-4 text-sm text-slate-600">
          <span>Chưa có tài khoản?</span>
          <Link
            to="/register"
            className="ml-1.5 font-medium text-indigo-800 underline hover:text-indigo-950"
          >
            Đăng ký tài khoản
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
