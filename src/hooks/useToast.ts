import { createContext, use, type ReactNode } from 'react';

type ShowToast = (message: ReactNode) => void;

/** ToastProvider가 채운다. 쓰는 쪽은 useToast()로만 꺼낸다 */
export const ToastContext = createContext<ShowToast | null>(null);

/**
 * 토스트 띄우기. 쓰는 쪽은 목록·스택 렌더링을 몰라도 된다 — ToastProvider가 앱에 스택 하나를 그린다.
 * 내용은 <output> 안에 들어가므로 span 같은 글자 요소만.
 */
export const useToast = (): ShowToast => {
  const showToast = use(ToastContext);
  if (!showToast) throw new Error('useToast는 ToastProvider 안에서만 쓸 수 있습니다');
  return showToast;
};
