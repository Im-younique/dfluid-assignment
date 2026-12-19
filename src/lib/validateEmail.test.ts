import { describe, expect, it } from 'vitest';
import { validateEmail } from './validateEmail';

describe('validateEmail', () => {
  it.each([
    { name: '명세 예시', value: 'email@domain.com' },
    { name: '기본 형태', value: 'user@example.com' },
    { name: '로컬 부분에 점', value: 'first.last@example.com' },
    { name: '로컬 부분에 +태그', value: 'user+news@example.com' },
    { name: '하위 도메인', value: 'user@mail.example.com' },
    { name: '하위 도메인 여러 단계', value: 'user@a.b.example.com' },
    { name: '대문자', value: 'User@Example.COM' },
  ])('올바른 형식: $name ($value)', ({ value }) => {
    expect(validateEmail(value)).toBe(true);
  });

  it.each([
    { name: '명세 예시(@·점 없음)', value: 'emaildomaincom' },
    { name: '빈 값', value: '' },
    { name: '도메인 없음', value: 'user@' },
    { name: '로컬 부분 없음', value: '@example.com' },
    { name: '최상위 도메인 없음', value: 'user@example' },
    { name: '최상위 도메인 1자', value: 'user@example.c' },
    { name: '@ 두 개', value: 'user@@example.com' },
    { name: '중간 공백', value: 'user @example.com' },
    { name: '연속된 점', value: 'user@mail..example.com' },
    { name: '도메인이 점으로 시작', value: 'user@.example.com' },
    { name: '끝이 점', value: 'user@example.com.' },
  ])('잘못된 형식: $name ($value)', ({ value }) => {
    expect(validateEmail(value)).toBe(false);
  });
});
