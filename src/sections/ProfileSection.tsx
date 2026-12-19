import { useState } from 'react';
import ProfileCard from '../components/ProfileCard';
import { PROFILES } from '../data/profiles';
import { shuffle } from '../lib/shuffle';

// 섹션 1 / R1: 페이지를 열 때마다 프로필 카드 순서를 무작위로.
const ProfileSection = () => {
  // 초기화 함수로 마운트 때 한 번만 섞는다. 이후 리렌더에서는 순서가 바뀌지 않는다.
  const [profiles] = useState(() => shuffle(PROFILES));

  return (
    <section
      aria-labelledby="profiles-title"
      className="mx-auto max-w-page px-page-x pt-section-top pb-section1-bottom"
    >
      {/* 시안(Zeplin 원문)의 "like" 뒤 줄바꿈 재현 — 제목 폭 750에서는 자연 줄바꿈 위치가 달라서 */}
      <h1 id="profiles-title" className="max-w-title font-exo text-title">
        Snap photos and share like <br />
        never before
      </h1>
      <ul className="mt-title-to-profiles grid grid-cols-3 gap-column-gap">
        {profiles.map((profile) => (
          <li key={profile.id}>
            <ProfileCard profile={profile} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ProfileSection;
