/**
 * RFC 5322 전체를 따르지 않는다 — 목적은 오타를 잡는 것이고, 실제 주소인지는 발송해 봐야 안다.
 * `@` 앞: 공백·`@`가 아닌 문자 1개 이상 / `@` 뒤: 빈 이름 없이 점으로 나뉜 이름 + 영문 2자 이상 최상위 도메인.
 */
const EMAIL_PATTERN = /^[^\s@]+@(?:[^\s@.]+\.)+[a-zA-Z]{2,}$/;

export const validateEmail = (value: string): boolean => EMAIL_PATTERN.test(value);
