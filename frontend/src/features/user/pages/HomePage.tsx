import { useCurrentUserQuery } from '@/features/auth/hooks/useAuthSession';
import { OnboardingHomeCard } from '@/features/user/components/OnboardingHomeCard';

export function HomePage() {
  const { user } = useCurrentUserQuery();
  if (!user) return null;

  return <OnboardingHomeCard user={user} />;
}
