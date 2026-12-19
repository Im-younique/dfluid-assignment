/**
 * Fisher–Yates: `sort(() => Math.random() - 0.5)`는 순서마다 확률이 치우쳐서 쓰지 않는다.
 * `noUncheckedIndexedAccess`라 `result[j]`가 `T | undefined`지만 i·j는 항상 범위 안이라 `as T`로 좁힌다.
 * random은 테스트에서 결과를 고정하려고 주입받는다.
 */
export const shuffle = <T>(items: readonly T[], random: () => number = Math.random): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const picked = result[j] as T;
    result[j] = result[i] as T;
    result[i] = picked;
  }
  return result;
};
