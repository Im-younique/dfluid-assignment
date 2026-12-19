import { describe, expect, it } from 'vitest';
import { shuffle } from './shuffle';

describe('shuffle', () => {
  it('같은 원소를 모두 그대로 담는다', () => {
    const items = [1, 2, 3, 4, 5];
    expect(shuffle(items).toSorted()).toEqual(items);
  });

  it('원본 배열을 바꾸지 않는다', () => {
    const items = [1, 2, 3];
    shuffle(items, () => 0.99);
    expect(items).toEqual([1, 2, 3]);
  });

  it.each([
    { name: '항상 자기 자리를 고르면 원래 순서', random: () => 0.999, expected: ['a', 'b', 'c'] },
    { name: '항상 맨 앞과 바꾸면 한 칸씩 밀림', random: () => 0, expected: ['b', 'c', 'a'] },
    { name: '가운데와 바꾸면 뒤 두 개만 교환', random: () => 0.5, expected: ['a', 'c', 'b'] },
  ])('주입한 난수로 결과가 고정된다: $name', ({ random, expected }) => {
    expect(shuffle(['a', 'b', 'c'], random)).toEqual(expected);
  });

  it.each([
    { name: '빈 배열', items: [] },
    { name: '원소 하나', items: ['only'] },
  ])('$name은 그대로 돌려준다', ({ items }) => {
    expect(shuffle(items)).toEqual(items);
  });

  it('여러 번 섞으면 3개의 모든 순서(6가지)가 나온다', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 500; i += 1) {
      seen.add(shuffle(['a', 'b', 'c']).join(''));
    }
    expect(seen.size).toBe(6);
  });
});
