import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { WorkspaceCreateForm } from '@/features/workspaces/components/WorkspaceCreateForm';

interface CreateWorkspaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (workspaceId: string) => void;
}

export function CreateWorkspaceDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateWorkspaceDialogProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo workspace mới</DialogTitle>
          <DialogDescription>
            Bạn sẽ tự động trở thành Chủ sở hữu (Owner) của không gian làm việc này.
          </DialogDescription>
        </DialogHeader>
        <WorkspaceCreateForm
          inputId="dialog-workspace-name"
          onCancel={() => onOpenChange(false)}
          onSuccess={(workspaceId) => {
            onOpenChange(false);
            if (onCreated) {
              onCreated(workspaceId);
            } else {
              navigate(`/workspaces/${workspaceId}`, {
                state: { justCreated: true },
              });
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
