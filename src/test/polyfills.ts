// jsdom에는 AnimationEvent가 없다. react-dom은 불러올 때 이 이름이 없으면 animationend 대신
// 접두사 이벤트(webkitAnimationEnd)만 듣기 때문에, react-dom보다 먼저 이 파일을 실행해 이름만 채운다.
// 실제 브라우저에는 영향 없음(테스트 설정 전용).
if (!('AnimationEvent' in window)) {
  Object.defineProperty(window, 'AnimationEvent', { value: class AnimationEvent extends Event {} });
}
