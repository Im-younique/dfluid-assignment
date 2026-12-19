import { describe, expect, it } from 'vitest';
import { isHttpsUrlOnHosts } from './url.js';

const HOSTS = ['images.unsplash.com', 'picsum.photos'];

describe('isHttpsUrlOnHosts', () => {
  it.each([
    'https://images.unsplash.com/photo-1?w=1920',
    'https://picsum.photos/seed/abc/1920/1080',
  ])('허용한 호스트의 https 주소는 통과: %s', (value) => {
    expect(isHttpsUrlOnHosts(value, HOSTS)).toBe(true);
  });

  it.each([
    { name: 'http', value: 'http://images.unsplash.com/photo-1' },
    { name: '다른 호스트', value: 'https://evil.example.com/photo-1' },
    { name: '호스트를 흉내 낸 하위 도메인', value: 'https://images.unsplash.com.evil.com/x' },
    { name: 'data 주소', value: 'data:image/png;base64,AAAA' },
    { name: '주소가 아닌 문자열', value: 'not a url' },
    { name: '문자열이 아님', value: 42 },
    { name: 'null', value: null },
  ])('$name이면 거부', ({ value }) => {
    expect(isHttpsUrlOnHosts(value, HOSTS)).toBe(false);
  });
});
