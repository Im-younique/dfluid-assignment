import { createContext, use, type ReactNode } from 'react';

type ShowToast = (message: ReactNode) => void;

export const ToastContext = createContext<ShowToast | null>(null);

// Provider 밖에서 쓰면 토스트가 조용히 안 뜨는 대신 바로 알 수 있게 던진다.
export const useToast = (): ShowToast => {
  const showToast = use(ToastContext);
  if (!showToast) throw new Error('useToast는 ToastProvider 안에서만 쓸 수 있습니다');
  return showToast;
};
