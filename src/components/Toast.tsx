import { useEffect, useState, type ReactNode } from 'react';

/** 자동으로 닫히기까지의 시간. 두 줄 문구를 읽기에 넉넉하게 */
export const TOAST_DURATION_MS = 6000;

type ToastProps = {
  /** 보여줄 내용(<output> 안이라 span 같은 글자 요소만). null이면 닫힌 상태 */
  message: ReactNode | null;
  onClose: () => void;
};

/**
 * 화면 오른쪽 아래에 잠깐 떠 있는 안내. 가운데에 두면 화면 아래에 걸친 입력창을 가려서 오른쪽으로 뺐다.
 * - 스크린리더: 처음부터 있는 status 영역에 내용만 넣어야 읽힌다(영역을 새로 만들지 않음).
 * - 포커스를 가져가지 않는다 — 입력하던 흐름을 끊지 않기 위해.
 */
const Toast = ({ message, onClose }: ToastProps) => {
  // <output>은 암묵적으로 role="status"(aria-live="polite") — 별도 role 속성 없이 스크린리더가 읽는다
  return (
    <output className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-end px-page-x">
      {message !== null && <ToastBox onClose={onClose}>{message}</ToastBox>}
    </output>
  );
};

type ToastBoxProps = { children: ReactNode; onClose: () => void };

/**
 * 열려 있는 동안만 존재하는 상자. 타이머와 "멈춤" 상태를 여기 두어 닫히면 함께 사라진다
 * (바깥에 두면 마우스를 올린 채 닫았을 때 mouseleave가 오지 않아 다음 토스트가 멈춘 채 시작되는 버그가 있었다).
 * 시간 제한(WCAG 2.2.1): 마우스·포커스가 올라 있으면 멈추고, 닫기 버튼으로 바로 닫을 수 있다.
 */
const ToastBox = ({ children, onClose }: ToastBoxProps) => {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setTimeout(onClose, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isPaused, onClose]);

  return (
    <span
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="pointer-events-auto flex max-w-form items-start gap-4 rounded-input bg-ink px-5 py-4 text-left font-exo text-control leading-natural text-page shadow-lg"
    >
      <span>{children}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
        className="cursor-pointer leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-page"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </span>
  );
};

export default Toast;
