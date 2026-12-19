import { useEffect, useState } from 'react';
import { isStoredBackground, type StoredBackground } from '../../shared/background';
import {
  clearStoredBackground,
  readStoredBackground,
  writeStoredBackground,
} from '../lib/backgroundStorage';
import { createPicsumBackground } from '../lib/picsumBackground';

/**
 * 모듈에 하나만 두어 StrictMode의 effect 두 번 실행·재마운트에도 /api/background를 한 번만 부른다.
 * localStorage를 못 쓰는 브라우저에서는 이 값이 새로고침 전까지 메모리 저장소 역할도 한다.
 */
let pendingBackground: Promise<StoredBackground> | null = null;

const fetchBackground = async (): Promise<StoredBackground> => {
  try {
    const response = await fetch('/api/background');
    if (response.ok) {
      const data: unknown = await response.json();
      if (isStoredBackground(data)) return data;
    }
  } catch {
    // 네트워크 실패도 아래 대체 이미지로
  }
  return createPicsumBackground();
};

/**
 * 대체 이미지(Picsum)여도 저장하고 다시 요청하지 않는다 — 재시도하면 같은 브라우저에서 배경이 바뀐다.
 */
const loadBackground = (): Promise<StoredBackground> => {
  pendingBackground ??= fetchBackground().then((background) => {
    writeStoredBackground(background);
    return background;
  });
  return pendingBackground;
};

type PersistentBackground = {
  background: StoredBackground | null;
  discardBrokenBackground: () => void;
};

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

  // 저장된 주소가 나중에 깨지면(사진 삭제 등) 그 이미지를 계속 고정하지 않게 저장값을 지운다.
  // 같은 방문 중에는 다시 받지 않는다 — 실패가 반복되지 않게, 다음 방문에 새로 받는다.
  const discardBrokenBackground = () => {
    setIsBroken(true);
    clearStoredBackground();
    pendingBackground = null;
  };

  return { background: isBroken ? null : background, discardBrokenBackground };
};
