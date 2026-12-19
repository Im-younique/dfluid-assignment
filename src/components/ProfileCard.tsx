import type { Profile } from '../data/profiles';

type ProfileCardProps = { profile: Profile };

const ProfileCard = ({ profile }: ProfileCardProps) => {
  const nameId = `profile-${profile.id}-name`;

  return (
    <article className="flex flex-col items-start">
      {/* 바로 아래 이름이 같은 정보를 주므로 장식 이미지(alt="")로 처리해 중복 낭독을 막는다 */}
      <img src={profile.image} alt="" className="size-profile-image rounded-full object-cover" />
      <h2 id={nameId} className="mt-profile-image-gap text-heading font-bold">
        {profile.name}
      </h2>
      <p className="mt-profile-text-gap text-body text-ink-muted">{profile.body}</p>
      {/*
        이동할 곳이 없어 링크가 아니라 버튼.
        같은 이름의 버튼이 3개라 aria-describedby로 카드 이름을 연결해 스크린리더에서 구분되게 한다.
        시안 링크 색은 AA 대비에 못 미치지만 시안 색을 유지하기로 해 axe 색 대비 검사에서만 뺀다.
      */}
      <button
        type="button"
        aria-describedby={nameId}
        data-a11y-exception="link-contrast"
        className="mt-profile-text-gap cursor-pointer font-exo text-body font-bold text-link uppercase hover:text-link-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Learn more
      </button>
    </article>
  );
};

export default ProfileCard;
