import type { ReactNode } from 'react';
import { ToastContext } from '../hooks/useToast';
import { useToastQueue } from '../hooks/useToastQueue';
import Toast from './Toast';

/**
 * 앱 전체에 토스트 스택 하나. 목록 상태와 렌더링은 여기서만 하고, 쓰는 쪽에는 showToast만 내려 준다.
 * 스택은 앱 최상단(main 뒤)에 한 번만 그린다 — 쓰는 쪽이 각자 그리면 스택이 여러 개 생긴다.
 */
const ToastProvider = ({ children }: { children: ReactNode }) => {
  const { toasts, showToast, dismissToast, handleToastExited } = useToastQueue();

  return (
    <ToastContext value={showToast}>
      {children}
      <Toast toasts={toasts} onDismiss={dismissToast} onExited={handleToastExited} />
    </ToastContext>
  );
};

export default ToastProvider;
