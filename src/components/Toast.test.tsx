import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ToastItem } from '../lib/toastQueue';
import Toast, { TOAST_DURATION_MS } from './Toast';

const toast = (id: number, message: string, isLeaving = false): ToastItem => ({
  id,
  message,
  isLeaving,
});

// 상자 = 애니메이션이 걸린 바깥 요소(문구 → 내용 span → 멈춤 처리 span → 간격 span → 상자)
const boxOf = (text: string) =>
  screen.getByText(text).parentElement?.parentElement?.parentElement as HTMLElement;
const hoverTargetOf = (text: string) => screen.getByText(text).parentElement as HTMLElement;

const renderToast = (toasts: ToastItem[]) => {
  const onDismiss = vi.fn();
  const onExited = vi.fn();
  const view = render(<Toast toasts={toasts} onDismiss={onDismiss} onExited={onExited} />);
  const rerender = (next: ToastItem[]) =>
    view.rerender(<Toast toasts={next} onDismiss={onDismiss} onExited={onExited} />);
  return { onDismiss, onExited, rerender };
};

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('토스트가 없어도 알림 영역은 남아 있다(스크린리더가 추가를 읽도록)', () => {
    renderToast([]);
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(region).toBeEmptyDOMElement();
    expect(region).toHaveAttribute('aria-live', 'polite');
  });

  it('여러 토스트를 한 알림 영역에 오래된 것부터 쌓는다', () => {
    renderToast([toast(1, 'First'), toast(2, 'Second')]);
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(
      /First.*Second/,
    );
  });

  it('정해진 시간이 지나면 그 토스트를 닫는다(토스트마다 따로)', () => {
    const { onDismiss } = renderToast([toast(1, 'First'), toast(2, 'Second')]);

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS - 1));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledWith(1);
    expect(onDismiss).toHaveBeenCalledWith(2);
  });

  it('마우스를 올려 둔 토스트는 닫히지 않고, 떠나면 다시 시간을 센다', () => {
    const { onDismiss } = renderToast([toast(1, 'Saved')]);

    fireEvent.mouseEnter(hoverTargetOf('Saved'));
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS * 2));
    expect(onDismiss).not.toHaveBeenCalled();

    fireEvent.mouseLeave(hoverTargetOf('Saved'));
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(onDismiss).toHaveBeenCalledWith(1);
  });

  it('마우스를 올린 채 사라져도 다음 토스트는 자동으로 닫힌다(멈춤 상태가 남지 않음)', () => {
    const { onDismiss, rerender } = renderToast([toast(1, 'First')]);
    fireEvent.mouseEnter(hoverTargetOf('First'));
    rerender([]); // 목록에서 지워짐 → mouseleave 없음
    rerender([toast(2, 'Second')]);

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(onDismiss).toHaveBeenCalledWith(2);
  });

  it('닫기 버튼으로 바로 닫을 수 있다', () => {
    const { onDismiss } = renderToast([toast(1, 'Saved')]);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(onDismiss).toHaveBeenCalledWith(1);
  });

  it('포커스가 있던 토스트를 닫으면 남은 토스트의 닫기 버튼으로 포커스를 넘긴다(새것 먼저)', () => {
    const { rerender } = renderToast([toast(1, 'First'), toast(2, 'Second'), toast(3, 'Third')]);
    const [first, second, third] = screen.getAllByRole('button', { name: 'Dismiss notification' });

    second?.focus();
    fireEvent.click(second as HTMLElement);
    expect(third).toHaveFocus();

    // 두 번째가 사라지는 중(inert)이면 건너뛴다
    rerender([toast(1, 'First'), toast(2, 'Second', true), toast(3, 'Third')]);
    third?.focus();
    fireEvent.click(third as HTMLElement);
    expect(first).toHaveFocus(); // 새것이 없으면 이전 것
  });

  it('마우스로 닫으면 포커스를 옮기지 않는다(받은 토스트가 멈추지 않게)', () => {
    renderToast([toast(1, 'First'), toast(2, 'Second')]);
    const [first, second] = screen.getAllByRole('button', { name: 'Dismiss notification' });
    first?.focus(); // 브라우저는 마우스로 누른 버튼에도 포커스를 준다
    fireEvent.click(first as HTMLElement, { detail: 1 });
    expect(second).not.toHaveFocus();
  });

  it('남은 토스트가 없으면 포커스를 옮기지 않는다', () => {
    renderToast([toast(1, 'Only')]);
    const button = screen.getByRole('button', { name: 'Dismiss notification' });
    button.focus();
    fireEvent.click(button);
    expect(button).toHaveFocus(); // 목록 갱신 전이라 그대로 — 옮길 대상이 없다는 뜻
  });

  it('사라지는 중이면 시간을 세지 않고, 포커스·스크린리더에서 빠지며, 애니메이션이 끝나면 지운다', () => {
    const { onDismiss, onExited } = renderToast([toast(1, 'Bye', true)]);
    const box = boxOf('Bye');

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(onDismiss).not.toHaveBeenCalled();
    expect(box).toHaveAttribute('inert');

    fireEvent.animationEnd(box);
    expect(onExited).toHaveBeenCalledWith(1);
  });

  it('나타나는 애니메이션이 끝날 때는 지우지 않는다', () => {
    const { onExited } = renderToast([toast(1, 'Hello')]);
    fireEvent.animationEnd(boxOf('Hello'));
    expect(onExited).not.toHaveBeenCalled();
  });
});
