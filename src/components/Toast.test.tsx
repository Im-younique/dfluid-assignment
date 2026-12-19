import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Toast, { TOAST_DURATION_MS } from './Toast';

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('닫힌 상태에서도 status 영역은 남아 있다(스크린리더가 내용 변화를 읽도록)', () => {
    render(<Toast message={null} onClose={() => {}} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('정해진 시간이 지나면 onClose를 부른다', () => {
    const onClose = vi.fn();
    render(<Toast message="Saved" onClose={onClose} />);
    expect(screen.getByRole('status')).toHaveTextContent('Saved');

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS - 1));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('마우스를 올려 둔 동안에는 닫히지 않고, 떠나면 다시 시간을 센다', () => {
    const onClose = vi.fn();
    render(<Toast message="Saved" onClose={onClose} />);
    const box = screen.getByText('Saved').parentElement as HTMLElement;

    fireEvent.mouseEnter(box);
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS * 2));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.mouseLeave(box);
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('마우스를 올린 채 닫아도 다음 토스트는 다시 자동으로 닫힌다(멈춤 상태가 남지 않음)', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Toast message="First" onClose={onClose} />);
    fireEvent.mouseEnter(screen.getByText('First').parentElement as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    rerender(<Toast message={null} onClose={onClose} />); // 부모가 닫음 → 상자가 사라짐(mouseleave 없음)
    onClose.mockClear();

    rerender(<Toast message="Second" onClose={onClose} />);
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('닫기 버튼으로 바로 닫을 수 있다', () => {
    const onClose = vi.fn();
    render(<Toast message="Saved" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
