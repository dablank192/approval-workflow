import { describe, expect, it } from 'vitest';
import {
  ApiError,
  mapAuthUserError,
  mapWorkspaceError,
  parseApiErrorResponse,
} from '@/lib/api-error';

describe('parseApiErrorResponse', () => {
  it('parses ProblemDetails JSON body', async () => {
    const response = new Response(
      JSON.stringify({ status: 406, detail: 'Email is invalid or duplicate' }),
      { status: 406, headers: { 'Content-Type': 'application/json' } }
    );

    const err = await parseApiErrorResponse(response);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(406);
    expect(err.detail).toBe('Email is invalid or duplicate');
  });

  it('handles empty or non-JSON body gracefully', async () => {
    const response = new Response('', { status: 401 });
    const err = await parseApiErrorResponse(response);
    expect(err.status).toBe(401);
    expect(err.detail).toBeNull();
  });
});

describe('mapAuthUserError', () => {
  it('maps register errors to exact Gate 0 BA messages', () => {
    expect(
      mapAuthUserError(
        'register',
        new ApiError({ status: 406, detail: 'Email is invalid or duplicate' })
      )
    ).toBe('Email này đã được sử dụng. Vui lòng dùng email khác.');

    expect(mapAuthUserError('register', new ApiError({ status: 400, detail: null }))).toBe(
      'Vui lòng nhập đầy đủ tên hiển thị, email và mật khẩu.'
    );

    expect(
      mapAuthUserError('register', new ApiError({ status: 500, detail: 'Unknown System Error' }))
    ).toBe('Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau.');
  });

  it('maps login errors', () => {
    expect(
      mapAuthUserError(
        'login',
        new ApiError({ status: 401, detail: 'Invalid Username or Password' })
      )
    ).toBe('Email hoặc mật khẩu không chính xác.');

    expect(mapAuthUserError('login', new ApiError({ status: 400, detail: null }))).toBe(
      'Vui lòng nhập email và mật khẩu.'
    );
  });

  it('maps userMe and userLookup errors', () => {
    expect(
      mapAuthUserError('userMe', new ApiError({ status: 404, detail: 'User Not Found' }))
    ).toBe('Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại.');

    expect(
      mapAuthUserError('userLookup', new ApiError({ status: 403, detail: 'Invalid User Lookup' }))
    ).toBe('Vui lòng nhập đúng một thông tin tìm kiếm (Email hoặc User ID).');

    expect(
      mapAuthUserError('userLookup', new ApiError({ status: 404, detail: 'Workspace not found' }))
    ).toBe('Không tìm thấy không gian làm việc.');

    expect(
      mapAuthUserError(
        'userLookup',
        new ApiError({ status: 400, detail: 'User not belong in the Workspace' })
      )
    ).toBe('Bạn không có quyền tra cứu thành viên trong không gian làm việc này.');

    expect(mapAuthUserError('userLookup', new ApiError({ status: 401, detail: null }))).toBe(
      'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
    );
  });
});

describe('mapWorkspaceError', () => {
  it('maps workspaceCreate and workspaceList errors', () => {
    expect(mapWorkspaceError('workspaceCreate', new ApiError({ status: 400, detail: null }))).toBe(
      'Vui lòng nhập tên workspace.'
    );
    expect(
      mapWorkspaceError(
        'workspaceCreate',
        new ApiError({ status: 500, detail: 'Unknown System Error' })
      )
    ).toBe('Không thể tạo workspace lúc này. Vui lòng thử lại sau.');
    expect(
      mapWorkspaceError(
        'workspaceList',
        new ApiError({ status: 500, detail: 'Unknown System Error' })
      )
    ).toBe('Không thể tải danh sách workspace. Vui lòng thử lại.');
  });

  it('maps workspaceDetail and workspaceMembers errors', () => {
    expect(
      mapWorkspaceError(
        'workspaceDetail',
        new ApiError({ status: 404, detail: 'Workspace not found' })
      )
    ).toBe('Không tìm thấy workspace hoặc bạn không có quyền truy cập.');

    expect(
      mapWorkspaceError(
        'workspaceMembers',
        new ApiError({ status: 404, detail: 'User Not Found' })
      )
    ).toBe('Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên.');
  });

  it('maps memberAdd errors including backend typo "Member already exised"', () => {
    expect(
      mapWorkspaceError(
        'memberAdd',
        new ApiError({ status: 403, detail: 'Invalid Roles Assignment' })
      )
    ).toBe(
      'Vai trò không hợp lệ. Chỉ có thể gán quyền Quản trị viên (Admin) hoặc Thành viên (Member).'
    );

    expect(
      mapWorkspaceError('memberAdd', new ApiError({ status: 403, detail: 'Member already exised' }))
    ).toBe('Người dùng này đã là thành viên của workspace.');

    expect(
      mapWorkspaceError('memberAdd', new ApiError({ status: 404, detail: 'User Not Found' }))
    ).toBe('Không tìm thấy người dùng hoặc bạn không có quyền thêm thành viên vào workspace này.');

    expect(mapWorkspaceError('memberAdd', new ApiError({ status: 400, detail: null }))).toBe(
      'Thông tin thành viên không hợp lệ. Vui lòng kiểm tra lại.'
    );

    expect(mapWorkspaceError('memberAdd', new ApiError({ status: 401, detail: null }))).toBe(
      'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
    );
  });
});
