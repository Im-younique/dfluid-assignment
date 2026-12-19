import { useEffect, useState } from 'react';
import { isStoredBackground, type StoredBackground } from '../../shared/background';
import {
  clearStoredBackground,
  readStoredBackground,
  writeStoredBackground,
} from '../lib/backgroundStorage';
import { createPicsumBackground } from '../lib/picsumBackground';

/**
 * 진행 중이거나 끝난 배경 요청. 모듈에 하나만 두어 StrictMode의 effect 두 번 실행·재마운트에도
 * /api/background를 한 번만 부른다(docs/CONVENTIONS.md 3번).
 * localStorage를 못 쓰는 브라우저에서는 이 값이 "메모리 저장소" 역할도 한다(새로고침 전까지 유지).
 */
let pendingBackground: Promise<StoredBackground> | null = null;

/** 서버에서 받아 검사한다. 어떤 실패든(네트워크·오류 상태·형식 불일치) Picsum 대체 이미지로. */
const fetchBackground = async (): Promise<StoredBackground> => {
  try {
    const response = await fetch('/api/background');
    if (response.ok) {
      const data: unknown = await response.json();
      if (isStoredBackground(data)) return data;
    }
  } catch {
    // 아래 대체 이미지로
  }
  return createPicsumBackground();
};

/**
 * 한 번 정해진 배경은 출처(Unsplash·Picsum)와 상관없이 저장하고 다시 요청하지 않는다 —
 * 재시도하면 같은 브라우저에서 이미지가 바뀌어 R2에 어긋난다(docs/DECISIONS.md R2).
 */
const loadBackground = (): Promise<StoredBackground> => {
  pendingBackground ??= fetchBackground().then((background) => {
    writeStoredBackground(background);
    return background;
  });
  return pendingBackground;
};

type PersistentBackground = {
  /** 받아 오는 중이거나 이미지가 깨졌으면 null — 섹션은 바탕색을 보여준다 */
  background: StoredBackground | null;
  /** 이미지 로드 실패 시 호출. 이번 방문은 바탕색으로, 저장값은 지워 다음 방문에 새로 받는다 */
  discardBrokenBackground: () => void;
};

/**
 * 섹션 2 배경. 저장값이 있으면 첫 렌더부터 그 값(요청 없음), 없으면 받아 오는 동안 null.
 * 요청이 실패해도 null로 남지 않고 Picsum 대체 이미지가 온다.
 * 저장된 이미지 주소가 나중에 깨지면(사진 삭제 등) 저장값을 지운다 — 정상일 때는 같은 이미지를 유지(R2)하고,
 * 깨진 이미지를 계속 고정하지 않는 것은 오류 처리. 같은 방문 중 바로 다시 받지는 않는다(실패 반복 방지).
 */
export const usePersistentBackground = (): PersistentBackground => {
  const [background, setBackground] = useState<StoredBackground | null>(readStoredBackground);
  const [isBroken, setIsBroken] = useState(false);

  useEffect(() => {
    if (background) return;
    // 정리 함수는 "언마운트 뒤 상태 갱신"만 막는다. 요청 자체는 모듈 Promise로 공유되어 취소하지 않는다.
    let isActive = true;
    void loadBackground().then((loaded) => {
      if (isActive) setBackground(loaded);
    });
    return () => {
      isActive = false;
    };
  }, [background]);

  const discardBrokenBackground = () => {
    setIsBroken(true);
    clearStoredBackground();
    pendingBackground = null;
  };

  return { background: isBroken ? null : background, discardBrokenBackground };
};
