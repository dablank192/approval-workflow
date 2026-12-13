import * as React from 'react';
import { AlertCircle, CheckCircle2, Loader2, Search, UserCheck } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useUserLookup } from '@/features/user/hooks/useUserLookup';
import {
  ASSIGNABLE_ROLES,
  MEMBER_ROLES,
} from '@/features/workspaces/constants/workspace-roles';
import { useAddWorkspaceMemberMutation } from '@/features/workspaces/hooks/useWorkspaces';
import { mapWorkspaceError } from '@/lib/api-error';
import { cn } from '@/lib/utils';

type LookupMode = 'email' | 'userId';
type AssignableRole = typeof MEMBER_ROLES.MEMBER | typeof MEMBER_ROLES.ADMIN;

interface AddMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  workspaceName?: string | null;
  onMemberAdded?: (message: string) => void;
}

export function AddMemberDialog({
  open,
  onOpenChange,
  workspaceId,
  workspaceName,
  onMemberAdded,
}: AddMemberDialogProps) {
  const [lookupMode, setLookupMode] = React.useState<LookupMode>('email');
  const [searchInput, setSearchInput] = React.useState('');
  const [searchValidationError, setSearchValidationError] = React.useState<string | null>(null);
  const [submittedSearch, setSubmittedSearch] = React.useState<{
    mode: LookupMode;
    value: string;
  } | null>(null);

  const [selectedRole, setSelectedRole] = React.useState<AssignableRole>(MEMBER_ROLES.MEMBER);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setLookupMode('email');
      setSearchInput('');
      setSearchValidationError(null);
      setSubmittedSearch(null);
      setSelectedRole(MEMBER_ROLES.MEMBER);
      setSubmitError(null);
    }
  }, [open]);

  const lookup = useUserLookup({
    workspaceId,
    userEmail: submittedSearch?.mode === 'email' ? submittedSearch.value : undefined,
    userId: submittedSearch?.mode === 'userId' ? submittedSearch.value : undefined,
    enabled: Boolean(open && submittedSearch),
  });

  const addMutation = useAddWorkspaceMemberMutation(workspaceId);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setSearchValidationError(
        lookupMode === 'email'
          ? 'Vui lòng nhập email người dùng cần tìm.'
          : 'Vui lòng nhập mã người dùng (User ID) cần tìm.'
      );
      setSubmittedSearch(null);
      return;
    }
    setSearchValidationError(null);
    setSubmittedSearch({ mode: lookupMode, value: trimmed });
  };

  const foundUser = lookup.foundUser;
  const alreadyMember = Boolean(foundUser?.isWorkspaceMember);
  const canSubmitAdd = Boolean(foundUser?.userId && !alreadyMember && !addMutation.isPending);

  const handleAddMember = async () => {
    if (!foundUser?.userId) return;
    setSubmitError(null);
    try {
      await addMutation.mutateAsync({
        data: {
          workspaceId,
          newMemberId: foundUser.userId,
          roles: selectedRole,
        },
      });
      onOpenChange(false);
      onMemberAdded?.('Đã thêm thành viên vào workspace.');
    } catch (error) {
      setSubmitError(mapWorkspaceError('memberAdd', error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            Thêm thành viên{workspaceName ? ` vào ${workspaceName}` : ''}
          </DialogTitle>
          <DialogDescription>
            Tra cứu tài khoản đã đăng ký trên hệ thống qua Email hoặc User ID, sau đó chọn vai trò
            phù hợp.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {submitError && (
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </Alert>
          )}

          {/* Step 1: User lookup (UC-USER-02) */}
          <form onSubmit={handleSearchSubmit} noValidate className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-slate-900">Tìm tài khoản</div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tiêu chí tra cứu">
                <button
                  type="button"
                  role="radio"
                  aria-checked={lookupMode === 'email'}
                  onClick={() => {
                    setLookupMode('email');
                    setSearchValidationError(null);
                    setSubmittedSearch(null);
                  }}
                  className={cn(
                    'cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700',
                    lookupMode === 'email'
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  )}
                >
                  Tìm theo Email
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={lookupMode === 'userId'}
                  onClick={() => {
                    setLookupMode('userId');
                    setSearchValidationError(null);
                    setSubmittedSearch(null);
                  }}
                  className={cn(
                    'cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700',
                    lookupMode === 'userId'
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  )}
                >
                  Tìm theo User ID (UUID)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lookup-user-input">
                {lookupMode === 'email' ? 'Email người dùng' : 'Mã người dùng (User ID)'}
              </Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="lookup-user-input"
                  type={lookupMode === 'email' ? 'email' : 'text'}
                  autoFocus
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setSearchValidationError(null);
                  }}
                  placeholder={
                    lookupMode === 'email'
                      ? 'nhanvien@congty.vn'
                      : '00000000-0000-0000-0000-000000000000'
                  }
                  aria-invalid={searchValidationError ? 'true' : undefined}
                  aria-describedby={searchValidationError ? 'lookup-input-error' : undefined}
                  className="flex-1"
                />
                <Button type="submit" variant="outline" disabled={lookup.isFetching}>
                  {lookup.isFetching ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Đang tìm...</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" aria-hidden="true" />
                      <span>Tìm kiếm</span>
                    </>
                  )}
                </Button>
              </div>
              {searchValidationError && (
                <p id="lookup-input-error" role="alert" className="text-xs font-medium text-red-700">
                  {searchValidationError}
                </p>
              )}
            </div>
          </form>

          {/* Lookup Feedback */}
          {lookup.isFetching && (
            <div
              aria-label="Đang tra cứu người dùng"
              className="space-y-2 rounded-md border border-slate-200 p-3.5"
            >
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3.5 w-56" />
              <Skeleton className="h-3.5 w-64" />
            </div>
          )}

          {!lookup.isFetching && lookup.errorMessage && (
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{lookup.errorMessage}</span>
            </Alert>
          )}

          {!lookup.isFetching && lookup.notFound && (
            <div className="rounded-md border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-700">
              Không tìm thấy người dùng phù hợp. Vui lòng kiểm tra lại{' '}
              {submittedSearch?.mode === 'email' ? 'email' : 'User ID'} đã nhập.
            </div>
          )}

          {!lookup.isFetching && foundUser && (
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <UserCheck className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                    <span className="truncate">{foundUser.displayName?.trim() || 'Người dùng'}</span>
                  </div>
                  <div className="truncate text-xs text-slate-600">
                    {foundUser.email?.trim() || '—'}
                  </div>
                  {foundUser.userId && (
                    <div className="break-all font-mono text-xs tabular-nums text-slate-500">
                      ID: {foundUser.userId}
                    </div>
                  )}
                </div>
                {alreadyMember ? (
                  <Badge variant="warning">Đã là thành viên</Badge>
                ) : (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>Sẵn sàng thêm</span>
                  </Badge>
                )}
              </div>
              {alreadyMember && (
                <p className="mt-2 text-xs text-amber-800">
                  Tài khoản này đã thuộc workspace nên không thể thêm lại. Hãy tìm tài khoản khác.
                </p>
              )}
            </div>
          )}

          {/* Step 2: Role Selection (BR-WS-05: Admin or Member only) */}
          <fieldset
            disabled={!foundUser?.userId || alreadyMember || addMutation.isPending}
            className="space-y-2 disabled:opacity-60"
          >
            <legend className="text-sm font-semibold text-slate-900">
              Chọn vai trò gán <span className="text-red-700">*</span>
            </legend>
            <div className="grid gap-2">
              {ASSIGNABLE_ROLES.map((roleOption) => {
                const checked = selectedRole === roleOption.code;
                return (
                  <label
                    key={roleOption.code}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors duration-150',
                      checked
                        ? 'border-indigo-300 bg-indigo-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50',
                      (!foundUser?.userId || alreadyMember) && 'cursor-not-allowed hover:bg-white'
                    )}
                  >
                    <input
                      type="radio"
                      name="workspace-member-role"
                      value={roleOption.code}
                      checked={checked}
                      onChange={() => setSelectedRole(roleOption.code)}
                      className="mt-1 h-4 w-4 accent-indigo-700"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-slate-900">
                        {roleOption.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                        {roleOption.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={addMutation.isPending}
          >
            Hủy
          </Button>
          <Button type="button" onClick={() => void handleAddMember()} disabled={!canSubmitAdd}>
            {addMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Đang thêm...</span>
              </>
            ) : (
              <span>Thêm vào workspace</span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
