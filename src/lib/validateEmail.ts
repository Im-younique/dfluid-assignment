/**
 * 이메일 형식이 맞는지 확인한다 (R3 뉴스레터 폼).
 *
 * RFC 5322 전체를 따르지 않는 "실용" 규칙 — 오타를 잡는 것이 목적이고, 실제 주소인지는 발송해 봐야 안다.
 * - `@` 앞(로컬 부분): 공백·`@`가 아닌 문자 1개 이상 (`first.last`, `user+tag` 허용)
 * - `@` 뒤(도메인): 점으로 나뉜 이름 1개 이상 + 마지막에 영문 2자 이상 최상위 도메인 (`example.com`, `mail.example.com`)
 * - 빈 이름(`mail..example.com`, `.example.com`)·공백·`@` 두 개는 거부
 *
 * 앞뒤 공백은 따로 자르지 않는다: `type="email"` 입력창은 브라우저가 값의 앞뒤 공백을 이미 제거한다.
 */
const EMAIL_PATTERN = /^[^\s@]+@(?:[^\s@.]+\.)+[a-zA-Z]{2,}$/;

export const validateEmail = (value: string): boolean => EMAIL_PATTERN.test(value);
