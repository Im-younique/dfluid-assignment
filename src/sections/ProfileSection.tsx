import { useState } from 'react';
import ProfileCard from '../components/ProfileCard';
import { PROFILES } from '../data/profiles';
import { shuffle } from '../lib/shuffle';

const ProfileSection = () => {
  // 리렌더마다 다시 섞이지 않게 초기화 함수로 마운트 때 한 번만 섞는다.
  const [profiles] = useState(() => shuffle(PROFILES));

  return (
    <section
      aria-labelledby="profiles-title"
      className="mx-auto max-w-page px-page-x pt-section-top pb-section1-bottom"
    >
      {/* 제목 폭에서 자연 줄바꿈 위치가 시안과 달라 "like" 뒤에서 직접 줄을 바꾼다 */}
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
