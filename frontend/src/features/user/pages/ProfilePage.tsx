import { useCurrentUserQuery } from '@/features/auth/hooks/useAuthSession';
import { ProfileCard } from '@/features/user/components/ProfileCard';

export function ProfilePage() {
  const { user } = useCurrentUserQuery();
  if (!user) return null;

  return <ProfileCard user={user} />;
}
