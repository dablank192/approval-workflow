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

const DETAIL_INVALID_USER_LOOKUP = 'Invalid User Lookup';
const DETAIL_WORKSPACE_NOT_FOUND = 'Workspace not found';
const DETAIL_USER_NOT_IN_WORKSPACE = 'User not belong in the Workspace';
const DETAIL_USER_NOT_FOUND = 'User Not Found';
const DETAIL_DUPLICATE_EMAIL = 'Email is invalid or duplicate';
const DETAIL_INVALID_CREDENTIAL = 'Invalid Username or Password';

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
