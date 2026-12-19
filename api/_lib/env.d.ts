// 서버리스 함수에서만 읽는 환경 변수라 브라우저 번들에는 들어가지 않는다.
// `_`로 시작하는 폴더는 Vercel이 함수로 배포하지 않는다.
declare namespace NodeJS {
  interface ProcessEnv {
    UNSPLASH_ACCESS_KEY?: string;
  }
}
