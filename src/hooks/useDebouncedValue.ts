import { useEffect, useState } from 'react';

/**
 * 값이 `delayMs` 동안 바뀌지 않으면 그때 따라 바뀌는 값. 처음 값은 바로 돌려준다.
 * 연속으로 바뀌는 동안에는 이전 값을 유지한다(예: 슬라이더를 누르고 있는 동안 안내를 미룸).
 */
export const useDebouncedValue = <T>(value: T, delayMs: number): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
};
