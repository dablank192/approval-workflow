import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProfileCard } from '@/features/user/components/ProfileCard';
import { renderWithProviders } from '@/test/test-utils';

describe('ProfileCard (UC-USER-01)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders user identity fields and copies User ID', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderWithProviders(
      <ProfileCard
        user={{
          id: '8f14e45f-eaab-4c1a-8f02-1234567890ab',
          email: 'nguyenvana@congty.vn',
          displayName: 'Nguyễn Văn A',
        }}
      />
    );

    expect(screen.getAllByText('Nguyễn Văn A').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('nguyenvana@congty.vn').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('8f14e45f-eaab-4c1a-8f02-1234567890ab')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sao chép ID' }));

    expect(writeText).toHaveBeenCalledWith('8f14e45f-eaab-4c1a-8f02-1234567890ab');
    await waitFor(() => {
      expect(screen.getByText('Đã sao chép')).toBeInTheDocument();
    });
  });

  it('falls back safely when nullable OpenAPI fields are null', () => {
    renderWithProviders(
      <ProfileCard
        user={{
          id: null,
          email: null,
          displayName: null,
        }}
      />
    );

    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(3);
    expect(screen.queryByRole('button', { name: 'Sao chép ID' })).not.toBeInTheDocument();
  });
});
