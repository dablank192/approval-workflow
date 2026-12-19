import { z } from 'zod';

export const WORKFLOW_NAME_MAX_LENGTH = 250;

export const createWorkflowSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên quy trình.'),
  description: z.string().trim().min(1, 'Vui lòng nhập mô tả quy trình.'),
});

export type CreateWorkflowFormValues = z.infer<typeof createWorkflowSchema>;

export const addWorkflowStepSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên bước phê duyệt.'),
  approvedUserId: z.string().trim().min(1, 'Vui lòng chọn người phê duyệt.'),
});

export type AddWorkflowStepFormValues = z.infer<typeof addWorkflowStepSchema>;
