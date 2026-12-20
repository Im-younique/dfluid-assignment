import type { ReactNode } from 'react';
import { ToastContext } from '../hooks/useToast';
import { useToastQueue } from '../hooks/useToastQueue';
import Toast from './Toast';

type ToastProviderProps = {
  children: ReactNode;
};

// 스택을 앱 최상단에서 한 번만 그린다 — 쓰는 쪽이 각자 그리면 스택이 여러 개 생긴다.
const ToastProvider = ({ children }: ToastProviderProps) => {
  const { toasts, showToast, dismissToast, handleToastExited } = useToastQueue();

  return (
    <ToastContext value={showToast}>
      {children}
      <Toast toasts={toasts} onDismiss={dismissToast} onExited={handleToastExited} />
    </ToastContext>
  );
};

export default ToastProvider;
