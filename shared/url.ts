/**
 * 서버와 클라이언트가 같이 쓰므로 브라우저·Node 양쪽에서 도는 표준 API만 쓴다.
 * 검사 전 값이라 `unknown`으로 받고, 통과하면 `string`으로 좁혀 준다.
 */
export const isHttpsUrlOnHosts = (value: unknown, hosts: readonly string[]): value is string => {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && hosts.includes(url.hostname);
  } catch {
    return false;
  }
};
