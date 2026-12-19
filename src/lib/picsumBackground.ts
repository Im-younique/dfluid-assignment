import type { StoredBackground } from '../../shared/background';

/** Picsum 사진(약 1,000장)보다 충분히 큰 seed 범위. 36진수로 바꾸면 6자 이내라 URL이 짧다. */
const SEED_RANGE = 1_000_000_000;

/**
 * Unsplash를 못 쓸 때(키 없음·한도 초과·장애)의 대체 배경. Lorem Picsum은 키·호출 제한이 없다.
 * seed가 같으면 같은 사진을 주므로, 처음 만든 seed가 담긴 주소를 저장하면 대체 이미지도 고정된다(R2).
 * Picsum seed 주소만으로는 작가를 알 수 없어(추가 API 호출 필요) 크레딧은 Lorem Picsum으로 표기한다.
 *
 * @param random 0 이상 1 미만의 난수 함수. 테스트에서 seed를 고정하려고 주입한다.
 */
export const createPicsumBackground = (random: () => number = Math.random): StoredBackground => {
  const seed = Math.floor(random() * SEED_RANGE).toString(36);
  return {
    source: 'picsum',
    url: `https://picsum.photos/seed/${seed}/1920/1080`,
    alt: 'Random photo from Lorem Picsum',
    authorName: 'Lorem Picsum',
    authorUrl: 'https://picsum.photos/',
  };
};
