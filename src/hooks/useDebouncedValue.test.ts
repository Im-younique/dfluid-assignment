import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from './useDebouncedValue';

describe('useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('처음 값은 바로 돌려준다', () => {
    const { result } = renderHook(() => useDebouncedValue(7, 500));
    expect(result.current).toBe(7);
  });

  it('연속으로 바뀌는 동안에는 이전 값을 유지하고, 멈춘 뒤 시간이 지나면 마지막 값으로 바뀐다', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 500), {
      initialProps: { value: 7 },
    });

    rerender({ value: 6 });
    act(() => vi.advanceTimersByTime(300));
    rerender({ value: 5 }); // 300ms 만에 또 바뀜 → 타이머 다시 시작
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe(7);

    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe(5); // 중간 값(6)은 건너뛴다
  });
});
