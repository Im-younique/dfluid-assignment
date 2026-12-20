import { useEffect, useState, type AnimationEvent, type ReactNode } from 'react';
import type { ToastItem } from '../lib/toastQueue';

/** 자동으로 닫히기까지의 시간. 두 줄 문구를 읽기에 넉넉하게 */
export const TOAST_DURATION_MS = 6000;

type ToastProps = {
  toasts: readonly ToastItem[];
  onDismiss: (id: number) => void;
  onExited: (id: number) => void;
};

/**
 * 오른쪽 아래에 둔다 — 가운데에 두면 화면 아래에 걸친 입력창을 가린다.
 * - aria-live 영역은 처음부터 있어야 그 안에 더해진 토스트를 스크린리더가 읽는다.
 *   aria-atomic이 기본값(false)이라 쌓인 토스트 중 새로 더해진 것만 읽는다.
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

/**
 * 포커스가 있던 토스트를 닫으면 남은 토스트의 닫기 버튼으로 넘긴다(새것 먼저, 없으면 이전 것) —
 * 닫히는 상자는 inert가 되어 포커스가 body로 빠지기 때문(Chrome 토스트 가이드).
 * 마지막 토스트면 옮기지 않는다: 성공 안내 뒤에 입력창으로 포커스가 튀는 쪽이 더 어색하다.
 */
const moveFocusToNeighborToast = (closingButton: HTMLButtonElement) => {
  const region = closingButton.closest('section');
  if (!region) return;
  const buttons = Array.from(
    region.querySelectorAll<HTMLButtonElement>('button[data-toast-dismiss]'),
  ).filter((button) => !button.closest('[inert]'));
  const index = buttons.indexOf(closingButton);
  (buttons[index + 1] ?? buttons[index - 1])?.focus();
};

type ToastBoxProps = {
  id: number;
  isLeaving: boolean;
  children: ReactNode;
  onDismiss: (id: number) => void;
  onExited: (id: number) => void;
};

/**
 * 타이머와 멈춤 상태를 상자마다 둔다 — 바깥에 두면 마우스를 올린 채 닫았을 때 mouseleave가 오지 않아
 * 다음 토스트가 멈춘 채 시작된다.
 * 마우스·포커스가 올라 있으면 멈추는 건 시간 제한 안내 기준(WCAG 2.2.1) 때문.
 * 사라지는 중에는 inert — aria-hidden은 안에 버튼이 있어 쓸 수 없고, inert는 포커스와 스크린리더에서 함께 뺀다.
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
          {/* min-w-0·wrap-anywhere: 긴 이메일 주소도 줄을 바꿔 닫기 버튼이 상자 밖으로 밀리지 않게 */}
          <span className="min-w-0 wrap-anywhere">{children}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            data-toast-dismiss
            onClick={(event) => {
              // 키보드로 누른 경우만(detail 0) — 마우스 클릭도 버튼에 포커스를 주는데, 옮기면 받은 토스트가
              // 포커스 때문에 멈춘 채(링도 안 보임) 닫히지 않는다.
              if (event.detail === 0 && document.activeElement === event.currentTarget) {
                moveFocusToNeighborToast(event.currentTarget);
              }
              onDismiss(id);
            }}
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
