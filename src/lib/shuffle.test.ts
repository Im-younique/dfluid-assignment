import { describe, expect, it } from 'vitest'
import { shuffle } from './shuffle'

describe('shuffle', () => {
  it('같은 원소를 모두 그대로 담는다', () => {
    const items = [1, 2, 3, 4, 5]
    expect(shuffle(items).toSorted()).toEqual(items)
  })

  it('원본 배열을 바꾸지 않는다', () => {
    const items = [1, 2, 3]
    shuffle(items, () => 0.99)
    expect(items).toEqual([1, 2, 3])
  })

  it.each([
    { name: '항상 첫 번째를 뽑으면 원래 순서', random: () => 0, expected: ['a', 'b', 'c'] },
    { name: '항상 마지막을 뽑으면 역순', random: () => 0.999, expected: ['c', 'b', 'a'] },
    { name: '가운데를 먼저 뽑으면 그 원소가 맨 앞', random: () => 0.5, expected: ['b', 'c', 'a'] },
  ])('주입한 난수로 결과가 고정된다: $name', ({ random, expected }) => {
    expect(shuffle(['a', 'b', 'c'], random)).toEqual(expected)
  })

  it.each([
    { name: '빈 배열', items: [] },
    { name: '원소 하나', items: ['only'] },
  ])('$name은 그대로 돌려준다', ({ items }) => {
    expect(shuffle(items)).toEqual(items)
  })

  it('여러 번 섞으면 3개의 모든 순서(6가지)가 나온다', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 500; i += 1) {
      seen.add(shuffle(['a', 'b', 'c']).join(''))
    }
    expect(seen.size).toBe(6)
  })
})
