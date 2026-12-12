import { useGetApiV1UserLookup } from '@/api/generated/user-get/user-get';
import type { GetApiV1UserLookupParams, UserGetResult } from '@/api/generated/model';
import { mapAuthUserError } from '@/lib/api-error';

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

export interface UseUserLookupInput {
  workspaceId: string;
  userId?: string;
  userEmail?: string;
  enabled?: boolean;
}

/**
 * Wraps Orval UC-USER-02 lookup query, enforcing required WorkspaceId and single-criterion rule.
 */
export function useUserLookup({
  workspaceId,
  userId,
  userEmail,
  enabled = true,
}: UseUserLookupInput) {
  const trimmedWorkspaceId = workspaceId.trim();
  const trimmedUserId = userId?.trim() ?? '';
  const trimmedEmail = userEmail?.trim() ?? '';

  const hasValidWorkspace = trimmedWorkspaceId.length > 0 && trimmedWorkspaceId !== EMPTY_GUID;
  const hasUserId = trimmedUserId.length > 0;
  const hasUserEmail = trimmedEmail.length > 0;
  const hasSingleCriterion = hasUserId !== hasUserEmail;

  const params: GetApiV1UserLookupParams | undefined =
    hasValidWorkspace && hasSingleCriterion
      ? {
          WorkspaceId: trimmedWorkspaceId,
          ...(hasUserId ? { UserId: trimmedUserId } : {}),
          ...(hasUserEmail ? { UserEmail: trimmedEmail } : {}),
        }
      : undefined;

  const query = useGetApiV1UserLookup(params, {
    query: {
      enabled: Boolean(enabled && params),
      retry: false,
    },
  });

  const foundUser: UserGetResult | null = query.data?.data ?? null;
  const notFound = query.isSuccess && foundUser === null;
  const errorMessage = query.isError ? mapAuthUserError('userLookup', query.error) : null;

  return {
    ...query,
    foundUser,
    notFound,
    errorMessage,
    isValidParams: Boolean(params),
  };
}
