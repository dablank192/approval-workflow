import * as React from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useActivateWorkflowMutation,
  useDeactivateWorkflowMutation,
} from '@/features/workflows/hooks/useWorkflows';
import { mapWorkflowError } from '@/lib/api-error';

interface WorkflowStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflowId: string;
  workspaceId: string;
  workflowName: string;
  onSuccess?: (message: string) => void;
}

export function ActivateWorkflowDialog({
  open,
  onOpenChange,
  workflowId,
  workspaceId,
  workflowName,
  onSuccess,
}: WorkflowStatusDialogProps) {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const activateMutation = useActivateWorkflowMutation(workflowId, workspaceId);

  React.useEffect(() => {
    if (open) {
      setErrorMessage(null);
    }
  }, [open]);

  const handleConfirm = async () => {
    setErrorMessage(null);
    try {
      await activateMutation.mutateAsync({ workflowId });
      onOpenChange(false);
      onSuccess?.('Đã kích hoạt quy trình phê duyệt.');
    } catch (error) {
      setErrorMessage(mapWorkflowError('workflowActivate', error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Kích hoạt quy trình "{workflowName}"?</DialogTitle>
          <DialogDescription>
            Sau khi kích hoạt, quy trình sẽ sẵn sàng để thành viên gửi duyệt yêu cầu mới và không
            thể thêm bước phê duyệt nào nữa.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <Alert variant="error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </Alert>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={activateMutation.isPending}
          >
            Hủy
          </Button>
          <Button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={activateMutation.isPending}
          >
            {activateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Đang kích hoạt...</span>
              </>
            ) : (
              <span>Kích hoạt quy trình</span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeactivateWorkflowDialog({
  open,
  onOpenChange,
  workflowId,
  workspaceId,
  workflowName,
  onSuccess,
}: WorkflowStatusDialogProps) {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const deactivateMutation = useDeactivateWorkflowMutation(workflowId, workspaceId);

  React.useEffect(() => {
    if (open) {
      setErrorMessage(null);
    }
  }, [open]);

  const handleConfirm = async () => {
    setErrorMessage(null);
    try {
      await deactivateMutation.mutateAsync({ workflowId });
      onOpenChange(false);
      onSuccess?.('Đã vô hiệu hóa quy trình phê duyệt.');
    } catch (error) {
      setErrorMessage(mapWorkflowError('workflowDeactivate', error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vô hiệu hóa quy trình "{workflowName}"?</DialogTitle>
          <DialogDescription>
            Quy trình sau khi vô hiệu hóa sẽ không thể kích hoạt lại. Các yêu cầu Nháp gắn với quy
            trình này sẽ không thể gửi duyệt; các yêu cầu đang chờ duyệt trước đó vẫn tiếp tục bình
            thường.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <Alert variant="error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </Alert>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deactivateMutation.isPending}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleConfirm()}
            disabled={deactivateMutation.isPending}
          >
            {deactivateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Đang vô hiệu hóa...</span>
              </>
            ) : (
              <span>Vô hiệu hóa quy trình</span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
