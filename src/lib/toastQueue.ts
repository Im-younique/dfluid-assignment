import type { ReactNode } from 'react';

export const MAX_TOASTS = 3;

/**
 * 닫아도 바로 지우지 않고 `isLeaving`으로 둔다 — 바로 지우면 사라지는 애니메이션 없이 뚝 사라진다.
 * 사라지는 중인 토스트는 최대 개수 계산에서 뺀다.
 */
export type ToastItem = { id: number; message: ReactNode; isLeaving: boolean };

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

export const startLeaving = (toasts: readonly ToastItem[], id: number): ToastItem[] =>
  toasts.map((toast) => (toast.id === id ? { ...toast, isLeaving: true } : toast));

export const removeToast = (toasts: readonly ToastItem[], id: number): ToastItem[] =>
  toasts.filter((toast) => toast.id !== id);
