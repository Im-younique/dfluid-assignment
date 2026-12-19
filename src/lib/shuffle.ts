/**
 * 배열을 무작위 순서로 섞은 새 배열을 돌려준다. 원본은 바꾸지 않는다.
 *
 * Fisher–Yates(Durstenfeld) 제자리 교환: 뒤에서부터 각 자리를 앞쪽 무작위 자리와 바꾼다. O(n),
 * 모든 순서가 같은 확률(`sort(() => Math.random() - 0.5)`는 치우침이 있어 쓰지 않음).
 * `noUncheckedIndexedAccess`로 `result[j]`가 `T | undefined`라 `as T`로 좁힌다 — i·j는 항상 범위 안.
 *
 * @param random 0 이상 1 미만의 난수 함수. 테스트에서 결과를 고정하려고 주입한다.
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
