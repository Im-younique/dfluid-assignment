import { describe, expect, it } from 'vitest';
import { addToast, MAX_TOASTS, removeToast, startLeaving, type ToastItem } from './toastQueue';

const addMany = (count: number) => {
  let toasts: ToastItem[] = [];
  for (let id = 0; id < count; id += 1) toasts = addToast(toasts, id, `#${id}`);
  return toasts;
};

describe('toastQueue', () => {
  it('새 토스트는 맨 뒤(가장 새것)에 쌓인다', () => {
    expect(addMany(2).map((toast) => toast.message)).toEqual(['#0', '#1']);
  });

  it(`보이는 토스트가 ${MAX_TOASTS}개를 넘으면 가장 오래된 것부터 사라지기 시작한다`, () => {
    const toasts = addMany(MAX_TOASTS + 1);
    expect(toasts.map((toast) => toast.isLeaving)).toEqual([true, false, false, false]);
  });

  it('이미 사라지는 중인 토스트는 개수에서 빠진다(그다음 오래된 것이 사라진다)', () => {
    const toasts = addMany(MAX_TOASTS + 2);
    expect(toasts.map((toast) => toast.isLeaving)).toEqual([true, true, false, false, false]);
  });

  it('닫으면 사라지는 중으로 바뀌고, 애니메이션이 끝나면 목록에서 지운다', () => {
    const leaving = startLeaving(addMany(2), 0);
    expect(leaving.map((toast) => toast.isLeaving)).toEqual([true, false]);
    expect(removeToast(leaving, 0).map((toast) => toast.id)).toEqual([1]);
  });
});
