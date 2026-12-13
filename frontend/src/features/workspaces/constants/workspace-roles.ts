import type { MemberStatus } from '@/api/generated/model';

export const MEMBER_ROLES = {
  OWNER: 'O',
  ADMIN: 'A',
  MEMBER: 'M',
} as const;

export type MemberRoleCode = (typeof MEMBER_ROLES)[keyof typeof MEMBER_ROLES];

export const ASSIGNABLE_ROLES = [
  {
    code: MEMBER_ROLES.MEMBER,
    label: 'Thành viên (Member)',
    description: 'Tạo và gửi yêu cầu, tạo workflow nháp và xử lý bước phê duyệt được giao.',
  },
  {
    code: MEMBER_ROLES.ADMIN,
    label: 'Quản trị viên (Admin)',
    description: 'Thêm thành viên mới và kích hoạt hoặc vô hiệu hóa workflow trong workspace.',
  },
] as const;

export function getRoleMeta(role?: string | null): {
  code: string;
  label: string;
  variant: 'indigo' | 'info' | 'neutral';
} {
  switch (role) {
    case MEMBER_ROLES.OWNER:
      return { code: 'O', label: 'Chủ sở hữu', variant: 'indigo' };
    case MEMBER_ROLES.ADMIN:
      return { code: 'A', label: 'Quản trị viên', variant: 'info' };
    case MEMBER_ROLES.MEMBER:
      return { code: 'M', label: 'Thành viên', variant: 'neutral' };
    default:
      return { code: role || '—', label: role || 'Không xác định', variant: 'neutral' };
  }
}

export function canManageMembers(role?: string | null): boolean {
  return role === MEMBER_ROLES.OWNER || role === MEMBER_ROLES.ADMIN;
}

export function getMemberStatusMeta(status: MemberStatus): {
  label: string;
  variant: 'success' | 'neutral';
} {
  if (status === 0) {
    return { label: 'Hoạt động', variant: 'success' };
  }
  return { label: 'Ngưng hoạt động', variant: 'neutral' };
}
