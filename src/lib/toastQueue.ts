import type { ReactNode } from 'react';

/** 동시에 보여 줄 토스트 수. 넘으면 오래된 것부터 사라진다 */
export const MAX_TOASTS = 3;

/**
 * 토스트 하나. `isLeaving`이면 사라지는 애니메이션 중 — 화면에는 아직 있지만 개수에서 빠지고,
 * 애니메이션이 끝나면 목록에서 지운다(바로 지우면 애니메이션 없이 뚝 사라진다).
 */
export type ToastItem = { id: number; message: ReactNode; isLeaving: boolean };

/** 맨 뒤(가장 새것)에 추가하고, 보이는 토스트가 최대 개수를 넘으면 오래된 것부터 사라지게 한다 */
export const addToast = (
  toasts: readonly ToastItem[],
  id: number,
  message: ReactNode,
): ToastItem[] => {
  const next = [...toasts, { id, message, isLeaving: false }];
  const visible = next.filter((toast) => !toast.isLeaving);
  const overflowIds = new Set(
    visible.slice(0, Math.max(0, visible.length - MAX_TOASTS)).map((toast) => toast.id),
  );
  return next.map((toast) => (overflowIds.has(toast.id) ? { ...toast, isLeaving: true } : toast));
};

/** 닫기(버튼·시간 초과): 사라지는 애니메이션을 시작한다 */
export const startLeaving = (toasts: readonly ToastItem[], id: number): ToastItem[] =>
  toasts.map((toast) => (toast.id === id ? { ...toast, isLeaving: true } : toast));

/** 사라지는 애니메이션이 끝나면 목록에서 지운다 */
export const removeToast = (toasts: readonly ToastItem[], id: number): ToastItem[] =>
  toasts.filter((toast) => toast.id !== id);
