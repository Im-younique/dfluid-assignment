import { useCallback, useRef, useState, type ReactNode } from 'react';
import { addToast, removeToast, startLeaving, type ToastItem } from '../lib/toastQueue';

// useCallback: 참조가 바뀌면 Toast의 타이머 effect가 렌더마다 다시 시작된다.
export const useToastQueue = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const showToast = useCallback((message: ReactNode) => {
    const id = nextId.current;
    nextId.current += 1;
    setToasts((current) => addToast(current, id, message));
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => startLeaving(current, id));
  }, []);

  const handleToastExited = useCallback((id: number) => {
    setToasts((current) => removeToast(current, id));
  }, []);

  return { toasts, showToast, dismissToast, handleToastExited };
};
