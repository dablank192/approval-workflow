export interface ApiErrorPayload {
  status: number;
  detail: string | null;
  errors?: Record<string, string[]>;
  raw?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly detail: string | null;
  readonly errors?: Record<string, string[]>;
  readonly raw?: unknown;

  constructor(payload: ApiErrorPayload) {
    super(payload.detail ?? `HTTP ${payload.status}`);
    this.name = 'ApiError';
    this.status = payload.status;
    this.detail = payload.detail;
    this.errors = payload.errors;
    this.raw = payload.raw;
  }
}

export type AuthUserErrorContext = 'register' | 'login' | 'logout' | 'userMe' | 'userLookup';

export type WorkspaceErrorContext =
  | 'workspaceCreate'
  | 'workspaceList'
  | 'workspaceDetail'
  | 'workspaceMembers'
  | 'memberAdd';

export type WorkflowErrorContext =
  | 'workflowCreate'
  | 'workflowStepAdd'
  | 'workflowActivate'
  | 'workflowDeactivate'
  | 'workflowList'
  | 'workflowDetail';

const DETAIL_INVALID_USER_LOOKUP = 'Invalid User Lookup';
const DETAIL_WORKSPACE_NOT_FOUND = 'Workspace not found';
const DETAIL_USER_NOT_IN_WORKSPACE = 'User not belong in the Workspace';
const DETAIL_USER_NOT_FOUND = 'User Not Found';
const DETAIL_DUPLICATE_EMAIL = 'Email is invalid or duplicate';
const DETAIL_INVALID_CREDENTIAL = 'Invalid Username or Password';
const DETAIL_INVALID_ROLES_ASSIGNMENT = 'Invalid Roles Assignment';
const DETAIL_MEMBER_ALREADY_EXISED = 'Member already exised';
const DETAIL_MEMBER_ALREADY_EXISTED = 'Member already existed';
const DETAIL_INVALID_WORKFLOW_CREATION = 'Invalid Workflow Creation';
const DETAIL_WORKFLOW_NOT_FOUND = 'Workflow not found';
const DETAIL_INVALID_WORKFLOW = 'Invalid Workflow';
const DETAIL_INVALID_WORKFLOW_STATUS = 'Invalid Workflow status';
const DETAIL_INVALID_WORKFLOW_ACTIVATION = 'Invalid Workflow Activation';
const DETAIL_INVALID_WORKFLOW_DEACTIVATION = 'Invalid Workflow Deactivation';

/**
 * Parses an HTTP error response body (ProblemDetails / ValidationProblemDetails) into ApiError.
 */
export async function parseApiErrorResponse(response: Response): Promise<ApiError> {
  let body: Record<string, unknown> | null = null;
  try {
    const text = await response.text();
    if (text) {
      body = JSON.parse(text) as Record<string, unknown>;
    }
  } catch {
    body = null;
  }

  const detail =
    body && typeof body.detail === 'string'
      ? body.detail
      : body && typeof body.title === 'string'
        ? body.title
        : null;

  const errors =
    body && typeof body.errors === 'object' && body.errors !== null
      ? (body.errors as Record<string, string[]>)
      : undefined;

  return new ApiError({
    status: response.status,
    detail,
    errors,
    raw: body,
  });
}

/**
 * Maps backend (HTTP status, ProblemDetails.detail) to approved Gate 0/1 Vietnamese BA messages.
 */
export function mapAuthUserError(context: AuthUserErrorContext, error: unknown): string {
  if (!(error instanceof ApiError)) {
    if (context === 'register') {
      return 'Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau.';
    }
    return 'Đã xảy ra lỗi kết nối. Vui lòng thử lại sau.';
  }

  const { status, detail } = error;

  switch (context) {
    case 'register':
      if (status === 406 && (detail === DETAIL_DUPLICATE_EMAIL || detail === null)) {
        return 'Email này đã được sử dụng. Vui lòng dùng email khác.';
      }
      if (status === 400) {
        return 'Vui lòng nhập đầy đủ tên hiển thị, email và mật khẩu.';
      }
      return 'Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau.';

    case 'login':
      if (status === 401 && (detail === DETAIL_INVALID_CREDENTIAL || detail === null)) {
        return 'Email hoặc mật khẩu không chính xác.';
      }
      if (status === 400) {
        return 'Vui lòng nhập email và mật khẩu.';
      }
      return 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.';

    case 'logout':
      return 'Không thể đăng xuất lúc này. Vui lòng thử lại.';

    case 'userMe':
      if (status === 404 && (detail === DETAIL_USER_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại.';
      }
      if (status === 401) {
        return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
      }
      return 'Không thể tải thông tin tài khoản. Vui lòng thử lại.';

    case 'userLookup':
      if (status === 403 && (detail === DETAIL_INVALID_USER_LOOKUP || detail === null)) {
        return 'Vui lòng nhập đúng một thông tin tìm kiếm (Email hoặc User ID).';
      }
      if (status === 404 && (detail === DETAIL_WORKSPACE_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy không gian làm việc.';
      }
      if (status === 400 && (detail === DETAIL_USER_NOT_IN_WORKSPACE || detail === null)) {
        return 'Bạn không có quyền tra cứu thành viên trong không gian làm việc này.';
      }
      if (status === 401) {
        return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
      }
      return 'Không thể tra cứu người dùng lúc này. Vui lòng thử lại.';
  }
}

/**
 * Maps backend (HTTP status, ProblemDetails.detail) to approved Gate 0/1 Vietnamese Workspace BA messages.
 */
export function mapWorkspaceError(context: WorkspaceErrorContext, error: unknown): string {
  if (!(error instanceof ApiError)) {
    if (context === 'workspaceList') {
      return 'Không thể tải danh sách workspace. Vui lòng thử lại.';
    }
    return 'Đã xảy ra lỗi kết nối. Vui lòng thử lại sau.';
  }

  const { status, detail } = error;

  if (status === 401) {
    return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  }

  switch (context) {
    case 'workspaceCreate':
      if (status === 400) {
        return 'Vui lòng nhập tên workspace.';
      }
      return 'Không thể tạo workspace lúc này. Vui lòng thử lại sau.';

    case 'workspaceList':
      return 'Không thể tải danh sách workspace. Vui lòng thử lại.';

    case 'workspaceDetail':
      if (status === 404 && (detail === DETAIL_WORKSPACE_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy workspace hoặc bạn không có quyền truy cập.';
      }
      return 'Không thể tải thông tin workspace. Vui lòng thử lại.';

    case 'workspaceMembers':
      if (status === 404 && (detail === DETAIL_USER_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên.';
      }
      return 'Không thể tải danh sách thành viên. Vui lòng thử lại.';

    case 'memberAdd':
      if (status === 403 && detail === DETAIL_INVALID_ROLES_ASSIGNMENT) {
        return 'Vai trò không hợp lệ. Chỉ có thể gán quyền Quản trị viên (Admin) hoặc Thành viên (Member).';
      }
      if (
        status === 403 &&
        (detail === DETAIL_MEMBER_ALREADY_EXISED || detail === DETAIL_MEMBER_ALREADY_EXISTED)
      ) {
        return 'Người dùng này đã là thành viên của workspace.';
      }
      if (status === 404 && (detail === DETAIL_USER_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy người dùng hoặc bạn không có quyền thêm thành viên vào workspace này.';
      }
      if (status === 400) {
        return 'Thông tin thành viên không hợp lệ. Vui lòng kiểm tra lại.';
      }
      return 'Không thể thêm thành viên lúc này. Vui lòng thử lại sau.';
  }
}

/**
 * Maps backend (HTTP status, ProblemDetails.detail) to approved Gate 0/1 Vietnamese Workflow BA messages.
 */
export function mapWorkflowError(context: WorkflowErrorContext, error: unknown): string {
  if (!(error instanceof ApiError)) {
    if (context === 'workflowList') {
      return 'Không thể tải danh sách quy trình. Vui lòng thử lại.';
    }
    return 'Đã xảy ra lỗi kết nối. Vui lòng thử lại sau.';
  }

  const { status, detail } = error;

  if (status === 401) {
    return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  }

  switch (context) {
    case 'workflowCreate':
      if (status === 400 && detail === DETAIL_INVALID_WORKFLOW_CREATION) {
        return 'Tên workflow đã tồn tại trong workspace hoặc bạn không còn quyền thao tác tại workspace này.';
      }
      if (status === 400) {
        return 'Vui lòng nhập đầy đủ tên và mô tả quy trình.';
      }
      return 'Không thể tạo quy trình lúc này. Vui lòng thử lại sau.';

    case 'workflowStepAdd':
      if (status === 404 && (detail === DETAIL_WORKFLOW_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy quy trình phê duyệt.';
      }
      if (status === 400 && detail === DETAIL_INVALID_WORKFLOW) {
        return 'Chỉ có thể thêm bước khi quy trình đang ở trạng thái Nháp (Draft).';
      }
      if (status === 400 && detail === DETAIL_INVALID_WORKFLOW_CREATION) {
        return 'Bạn hoặc người phê duyệt được chọn không phải thành viên đang hoạt động của workspace.';
      }
      if (status === 400) {
        return 'Vui lòng nhập tên bước và chọn người phê duyệt.';
      }
      return 'Không thể thêm bước lúc này. Vui lòng thử lại sau.';

    case 'workflowActivate':
      if (status === 404 && (detail === DETAIL_WORKFLOW_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy quy trình phê duyệt.';
      }
      if (status === 400 && detail === DETAIL_USER_NOT_IN_WORKSPACE) {
        return 'Bạn không có quyền kích hoạt quy trình trong workspace này.';
      }
      if (status === 400 && detail === DETAIL_INVALID_WORKFLOW_STATUS) {
        return 'Chỉ có thể kích hoạt quy trình đang ở trạng thái Nháp (Draft).';
      }
      if (status === 406 && (detail === DETAIL_INVALID_WORKFLOW_ACTIVATION || detail === null)) {
        return 'Quy trình cần có ít nhất 1 bước phê duyệt trước khi kích hoạt.';
      }
      return 'Không thể kích hoạt quy trình lúc này. Vui lòng thử lại sau.';

    case 'workflowDeactivate':
      if (status === 404 && (detail === DETAIL_WORKFLOW_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy quy trình phê duyệt.';
      }
      if (status === 400 && detail === DETAIL_USER_NOT_IN_WORKSPACE) {
        return 'Bạn không có quyền thao tác trên workspace này.';
      }
      if (status === 403 && (detail === DETAIL_INVALID_WORKFLOW_DEACTIVATION || detail === null)) {
        return 'Chỉ Chủ sở hữu hoặc Quản trị viên mới có quyền vô hiệu hóa quy trình.';
      }
      if (status === 400 && detail === DETAIL_INVALID_WORKFLOW_STATUS) {
        return 'Chỉ có thể vô hiệu hóa quy trình đang ở trạng thái Hoạt động (Active).';
      }
      return 'Không thể vô hiệu hóa quy trình lúc này. Vui lòng thử lại sau.';

    case 'workflowList':
      if (status === 404 && (detail === DETAIL_WORKSPACE_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy không gian làm việc.';
      }
      if (status === 400 && detail === DETAIL_USER_NOT_IN_WORKSPACE) {
        return 'Bạn không phải thành viên đang hoạt động của workspace này.';
      }
      return 'Không thể tải danh sách quy trình. Vui lòng thử lại.';

    case 'workflowDetail':
      if (status === 404 && (detail === DETAIL_WORKFLOW_NOT_FOUND || detail === null)) {
        return 'Không tìm thấy quy trình phê duyệt.';
      }
      if (status === 400 && detail === DETAIL_INVALID_WORKFLOW) {
        return 'Bạn không có quyền xem quy trình phê duyệt này.';
      }
      return 'Không thể tải chi tiết quy trình. Vui lòng thử lại.';
  }
}
