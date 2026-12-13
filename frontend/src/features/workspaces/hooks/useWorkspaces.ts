import { useQueryClient } from '@tanstack/react-query';
import {
  getGetApiV1WorkspaceMembersQueryKey,
  useGetApiV1WorkspaceMembers,
} from '@/api/generated/get-all-member/get-all-member';
import { usePostApiV1WorkspaceNewMember } from '@/api/generated/member-add/member-add';
import {
  getGetApiV1WorkspaceQueryKey,
  useGetApiV1Workspace,
} from '@/api/generated/my-workspace-get/my-workspace-get';
import { useCreateWorkspace } from '@/api/generated/workspace-create/workspace-create';
import { useGetApiV1WorkspaceWorkspaceId } from '@/api/generated/workspace-get/workspace-get';

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

function isValidWorkspaceId(workspaceId?: string): workspaceId is string {
  const trimmed = workspaceId?.trim() ?? '';
  return trimmed.length > 0 && trimmed !== EMPTY_GUID;
}

export function useMyWorkspacesQuery() {
  const query = useGetApiV1Workspace({
    query: {
      staleTime: 30_000,
    },
  });

  const workspaces = query.data?.data ?? [];

  return {
    ...query,
    workspaces,
  };
}

export function useWorkspaceMembership(workspaceId?: string) {
  const { workspaces, isLoading } = useMyWorkspacesQuery();
  const membership = isValidWorkspaceId(workspaceId)
    ? workspaces.find((item) => item.workspaceId === workspaceId) ?? null
    : null;

  return {
    membership,
    isLoading,
  };
}

export function useWorkspaceDetailQuery(workspaceId?: string) {
  const validId = isValidWorkspaceId(workspaceId) ? workspaceId : '';

  const query = useGetApiV1WorkspaceWorkspaceId(validId, {
    query: {
      enabled: Boolean(validId),
      retry: false,
    },
  });

  return {
    ...query,
    workspace: query.data?.data ?? null,
  };
}

export function useWorkspaceMembersQuery(workspaceId?: string) {
  const validId = isValidWorkspaceId(workspaceId) ? workspaceId : '';

  const query = useGetApiV1WorkspaceMembers(
    validId ? { WorkspaceId: validId } : undefined,
    {
      query: {
        enabled: Boolean(validId),
        retry: false,
      },
    }
  );

  return {
    ...query,
    members: query.data?.data ?? [],
  };
}

export function useCreateWorkspaceMutation() {
  const queryClient = useQueryClient();

  return useCreateWorkspace({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getGetApiV1WorkspaceQueryKey() });
      },
    },
  });
}

export function useAddWorkspaceMemberMutation(workspaceId: string) {
  const queryClient = useQueryClient();

  return usePostApiV1WorkspaceNewMember({
    mutation: {
      onSuccess: () => {
        if (isValidWorkspaceId(workspaceId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkspaceMembersQueryKey({ WorkspaceId: workspaceId }),
          });
        }
      },
    },
  });
}
