import { z } from 'zod';

export const WORKSPACE_NAME_MAX_LENGTH = 200;

export const createWorkspaceSchema = z.object({
  workspaceName: z.string().trim().min(1, 'Vui lòng nhập tên workspace.'),
});

export type CreateWorkspaceFormValues = z.infer<typeof createWorkspaceSchema>;
