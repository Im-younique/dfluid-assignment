/**
 * 배열을 무작위 순서로 섞은 새 배열을 돌려준다. 원본은 바꾸지 않는다.
 *
 * Fisher–Yates 원래 방식: 남은 원소 중 하나를 균등한 확률로 뽑아 결과로 옮기기를 반복한다.
 * 모든 순서가 같은 확률로 나온다(`sort(() => Math.random() - 0.5)`는 치우침이 있어 쓰지 않음).
 * 뽑힌 원소를 splice로 꺼내므로 인덱스 접근(`T | undefined`) 없이 타입이 그대로 유지된다.
 * 원소 수가 적어(프로필 3개) 제자리 교환 방식과 성능 차이는 의미 없다.
 *
 * @param random 0 이상 1 미만의 난수 함수. 테스트에서 결과를 고정하려고 주입한다.
 */
export const shuffle = <T>(items: readonly T[], random: () => number = Math.random): T[] => {
  const remaining = [...items]
  const result: T[] = []
  while (remaining.length > 0) {
    const index = Math.floor(random() * remaining.length)
    result.push(...remaining.splice(index, 1))
  }
  return result
}
