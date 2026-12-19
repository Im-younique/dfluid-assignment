import { render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useToast } from '../hooks/useToast';
import ToastProvider from './ToastProvider';

const ShowButton = () => {
  const showToast = useToast();
  return (
    <button type="button" onClick={() => showToast('Saved')}>
      Save
    </button>
  );
};

describe('ToastProvider', () => {
  it('안쪽 어디서든 useToast로 띄운 토스트를 앱의 스택 하나에 보여준다', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ShowButton />
        <ShowButton />
      </ToastProvider>,
    );

    const [first, second] = screen.getAllByRole('button', { name: 'Save' });
    if (!first || !second) throw new Error('버튼이 없습니다');
    await user.click(first);
    await user.click(second);

    expect(screen.getAllByRole('region', { name: 'Notifications' })).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(/Saved.*Saved/);
  });

  it('Provider 밖에서 useToast를 쓰면 바로 알 수 있게 오류를 던진다', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}); // React의 오류 로그 숨김
    expect(() => renderHook(() => useToast())).toThrow('ToastProvider 안에서만');
    vi.restoreAllMocks();
  });
});
