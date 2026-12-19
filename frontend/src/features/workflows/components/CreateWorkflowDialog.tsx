import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { WorkflowCreateForm } from '@/features/workflows/components/WorkflowCreateForm';

interface CreateWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
}

export function CreateWorkflowDialog({
  open,
  onOpenChange,
  workspaceId,
}: CreateWorkflowDialogProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo quy trình phê duyệt mới</DialogTitle>
          <DialogDescription>
            Quy trình mới tạo sẽ ở trạng thái Nháp (Draft) để bạn thêm các bước phê duyệt tuần tự.
          </DialogDescription>
        </DialogHeader>
        <WorkflowCreateForm
          workspaceId={workspaceId}
          idPrefix="dialog-workflow"
          onCancel={() => onOpenChange(false)}
          onSuccess={(workflowId) => {
            onOpenChange(false);
            navigate(`/workspaces/${workspaceId}/workflows/${workflowId}`, {
              state: { justCreated: true },
            });
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
