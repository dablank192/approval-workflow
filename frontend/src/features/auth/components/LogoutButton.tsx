import * as React from 'react';
import { Loader2, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePostApiV1AuthLogout } from '@/api/generated/auth-logout/auth-logout';
import { Button, type ButtonProps } from '@/components/ui/button';
import { useClearClientSession } from '@/features/auth/hooks/useAuthSession';
import { mapAuthUserError } from '@/lib/api-error';

interface LogoutButtonProps extends Omit<ButtonProps, 'onClick'> {
  label?: string;
  onErrorMessage?: (message: string) => void;
}

export function LogoutButton({
  label = 'Đăng xuất',
  onErrorMessage,
  variant = 'outline',
  ...props
}: LogoutButtonProps) {
  const navigate = useNavigate();
  const clearClientSession = useClearClientSession();
  const logoutMutation = usePostApiV1AuthLogout();
  const [localError, setLocalError] = React.useState<string | null>(null);

  const handleLogout = async () => {
    setLocalError(null);
    try {
      await logoutMutation.mutateAsync();
      clearClientSession();
      navigate('/login', { replace: true });
    } catch (error) {
      const msg = mapAuthUserError('logout', error);
      setLocalError(msg);
      onErrorMessage?.(msg);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant={variant}
        disabled={logoutMutation.isPending}
        onClick={() => void handleLogout()}
        {...props}
      >
        {logoutMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogOut className="h-4 w-4" aria-hidden="true" />
        )}
        {logoutMutation.isPending ? 'Đang đăng xuất...' : label}
      </Button>
      {localError && !onErrorMessage && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {localError}
        </p>
      )}
    </div>
  );
}
