import { isStoredBackground, type StoredBackground } from '../../shared/background';

/** 저장 형식이 바뀌면 v2로 올려 예전 값과 섞이지 않게 한다 */
export const BACKGROUND_STORAGE_KEY = 'dfluid:newsletter-bg:v1';

/**
 * 저장된 배경을 읽는다. 없거나·깨졌거나·허용 호스트가 아니면 null(→ 새로 받는다).
 * 사파리 개인정보 보호 모드·쿠키 차단에서는 localStorage 접근 자체가 예외를 던져 try로 감싼다.
 */
export const readStoredBackground = (): StoredBackground | null => {
  try {
    const raw = window.localStorage.getItem(BACKGROUND_STORAGE_KEY);
    if (raw === null) return null;
    const value: unknown = JSON.parse(raw);
    return isStoredBackground(value) ? value : null;
  } catch {
    return null;
  }
};

/** 저장에 실패하면(접근 불가·용량 초과) 조용히 넘어간다 — 화면은 메모리 값으로 계속 보여준다 */
export const writeStoredBackground = (background: StoredBackground): void => {
  try {
    window.localStorage.setItem(BACKGROUND_STORAGE_KEY, JSON.stringify(background));
  } catch {
    // 저장 불가: 이번 방문 동안만 유지
  }
};

/** 저장값을 지운다(저장된 이미지가 깨졌을 때). 접근 불가면 지울 것도 없으니 넘어간다 */
export const clearStoredBackground = (): void => {
  try {
    window.localStorage.removeItem(BACKGROUND_STORAGE_KEY);
  } catch {
    // 접근 불가
  }
};
