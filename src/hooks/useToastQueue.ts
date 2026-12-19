import { useCallback, useRef, useState, type ReactNode } from 'react';
import { addToast, removeToast, startLeaving, type ToastItem } from '../lib/toastQueue';

/**
 * 쌓이는 토스트 목록. 규칙(최대 개수·사라지는 순서)은 lib/toastQueue의 순수 함수에 있고, 여기는 상태만 든다.
 * 함수들은 같은 참조를 유지한다 — Toast의 타이머 effect가 렌더마다 다시 시작되지 않도록.
 */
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
