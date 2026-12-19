import { useEffect, useState, type AnimationEvent, type ReactNode } from 'react';
import type { ToastItem } from '../lib/toastQueue';

/** 자동으로 닫히기까지의 시간. 두 줄 문구를 읽기에 넉넉하게 */
export const TOAST_DURATION_MS = 6000;

type ToastProps = {
  /** 보여줄 토스트들(오래된 것부터) */
  toasts: readonly ToastItem[];
  /** 닫기 버튼·시간 초과 → 사라지는 애니메이션 시작 */
  onDismiss: (id: number) => void;
  /** 사라지는 애니메이션이 끝남 → 목록에서 지운다 */
  onExited: (id: number) => void;
};

/**
 * 화면 오른쪽 아래에 쌓이는 안내. 가운데에 두면 화면 아래에 걸친 입력창을 가려서 오른쪽으로 뺐다.
 * 새것이 아래, 오래된 것이 위 — 최대 개수를 넘으면 맨 위부터 사라진다(lib/toastQueue).
 * - 스크린리더: 처음부터 있는 aria-live 영역에 토스트를 더해야 읽힌다(영역을 새로 만들지 않음).
 *   aria-atomic이 없어(기본 false) 쌓여 있는 토스트 중 새로 더해진 것만 읽는다.
 *   "Notifications"라는 이름의 영역이라 스크린리더의 영역 목록에서도 찾을 수 있다.
 * - 포커스를 가져가지 않는다 — 입력하던 흐름을 끊지 않기 위해.
 */
const Toast = ({ toasts, onDismiss, onExited }: ToastProps) => {
  return (
    <section
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed right-page-x bottom-8 z-50 flex flex-col items-end"
    >
      {toasts.map((toast) => (
        <ToastBox
          key={toast.id}
          id={toast.id}
          isLeaving={toast.isLeaving}
          onDismiss={onDismiss}
          onExited={onExited}
        >
          {toast.message}
        </ToastBox>
      ))}
    </section>
  );
};

type ToastBoxProps = {
  id: number;
  isLeaving: boolean;
  children: ReactNode;
  onDismiss: (id: number) => void;
  onExited: (id: number) => void;
};

/**
 * 토스트 하나. 타이머와 "멈춤" 상태를 상자마다 두어 상자가 사라지면 함께 사라진다
 * (바깥에 두면 마우스를 올린 채 닫았을 때 mouseleave가 오지 않아 다음 토스트가 멈춘 채 시작되는 버그가 있었다).
 * 시간 제한(WCAG 2.2.1): 마우스·포커스가 올라 있으면 멈추고, 닫기 버튼으로 바로 닫을 수 있다.
 * 사라지는 중에는 inert — 닫기 버튼이 포커스·스크린리더에서 빠진다.
 */
const ToastBox = ({ id, isLeaving, children, onDismiss, onExited }: ToastBoxProps) => {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || isLeaving) return;
    const timer = setTimeout(() => onDismiss(id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [id, isPaused, isLeaving, onDismiss]);

  // 안쪽 요소의 애니메이션 이벤트도 올라오므로 이 상자 자신의 것만, 그리고 사라질 때만
  const handleAnimationEnd = (event: AnimationEvent<HTMLSpanElement>) => {
    if (isLeaving && event.target === event.currentTarget) onExited(id);
  };

  return (
    <span
      inert={isLeaving}
      onAnimationEnd={handleAnimationEnd}
      className={`grid ${
        isLeaving
          ? 'motion-safe:animate-toast-exit motion-reduce:animate-toast-exit-reduced'
          : 'motion-safe:animate-toast-enter motion-reduce:animate-toast-enter-reduced'
      }`}
    >
      {/* min-h-0: 높이가 0fr까지 줄어들 수 있게. pt-3: 토스트 사이 간격도 함께 줄어든다 */}
      <span className="min-h-0 pt-3">
        <span
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="pointer-events-auto flex max-w-form items-start gap-4 rounded-input bg-ink px-5 py-4 text-left font-exo text-control leading-natural text-page shadow-lg forced-colors:border"
        >
          <span>{children}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(id)}
            className="cursor-pointer leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-page"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </span>
      </span>
    </span>
  );
};

export default Toast;
