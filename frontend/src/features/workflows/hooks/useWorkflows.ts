import { useQueryClient } from '@tanstack/react-query';
import { usePostApiV1WorkflowWorkflowIdActivate } from '@/api/generated/workflow-activate/workflow-activate';
import { usePostApiV1WorkflowNew } from '@/api/generated/workflow-create/workflow-create';
import { usePostApiV1WorkflowWorkflowIdDeactive } from '@/api/generated/workflow-deactivate/workflow-deactivate';
import {
  getGetApiV1WorkflowWorkflowIdDetailQueryKey,
  useGetApiV1WorkflowWorkflowIdDetail,
} from '@/api/generated/workflow-detail-get/workflow-detail-get';
import {
  getGetApiV1WorkflowWorkspaceIdQueryKey,
  useGetApiV1WorkflowWorkspaceId,
} from '@/api/generated/workflow-get/workflow-get';
import { usePostApiV1WorkflowStepNew } from '@/api/generated/workflow-step-add/workflow-step-add';

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

function isValidGuid(id?: string): id is string {
  const trimmed = id?.trim() ?? '';
  return trimmed.length > 0 && trimmed !== EMPTY_GUID;
}

export function useWorkspaceWorkflowsQuery(workspaceId?: string) {
  const validId = isValidGuid(workspaceId) ? workspaceId : '';

  const query = useGetApiV1WorkflowWorkspaceId(validId, {
    query: {
      enabled: Boolean(validId),
      retry: false,
    },
  });

  return {
    ...query,
    workflows: query.data?.data ?? [],
  };
}

export function useWorkflowDetailQuery(workflowId?: string) {
  const validId = isValidGuid(workflowId) ? workflowId : '';

  const query = useGetApiV1WorkflowWorkflowIdDetail(validId, {
    query: {
      enabled: Boolean(validId),
      retry: false,
    },
  });

  return {
    ...query,
    workflow: query.data?.data ?? null,
  };
}

export function useCreateWorkflowMutation(workspaceId: string) {
  const queryClient = useQueryClient();

  return usePostApiV1WorkflowNew({
    mutation: {
      onSuccess: () => {
        if (isValidGuid(workspaceId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkflowWorkspaceIdQueryKey(workspaceId),
          });
        }
      },
    },
  });
}

export function useAddWorkflowStepMutation(workflowId: string, workspaceId?: string) {
  const queryClient = useQueryClient();

  return usePostApiV1WorkflowStepNew({
    mutation: {
      onSuccess: () => {
        if (isValidGuid(workflowId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkflowWorkflowIdDetailQueryKey(workflowId),
          });
        }
        if (isValidGuid(workspaceId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkflowWorkspaceIdQueryKey(workspaceId),
          });
        }
      },
    },
  });
}

export function useActivateWorkflowMutation(workflowId: string, workspaceId?: string) {
  const queryClient = useQueryClient();

  return usePostApiV1WorkflowWorkflowIdActivate({
    mutation: {
      onSuccess: () => {
        if (isValidGuid(workflowId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkflowWorkflowIdDetailQueryKey(workflowId),
          });
        }
        if (isValidGuid(workspaceId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkflowWorkspaceIdQueryKey(workspaceId),
          });
        }
      },
    },
  });
}

export function useDeactivateWorkflowMutation(workflowId: string, workspaceId?: string) {
  const queryClient = useQueryClient();

  return usePostApiV1WorkflowWorkflowIdDeactive({
    mutation: {
      onSuccess: () => {
        if (isValidGuid(workflowId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkflowWorkflowIdDetailQueryKey(workflowId),
          });
        }
        if (isValidGuid(workspaceId)) {
          void queryClient.invalidateQueries({
            queryKey: getGetApiV1WorkflowWorkspaceIdQueryKey(workspaceId),
          });
        }
      },
    },
  });
}
