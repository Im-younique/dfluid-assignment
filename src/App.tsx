import NewsletterSection from './sections/NewsletterSection';
import PlacesSection from './sections/PlacesSection';
import ProfileSection from './sections/ProfileSection';

// 콘텐츠 폭(max-w-page)은 각 섹션이 정한다 — 섹션 2 배경은 화면 끝까지(풀블리드), 내용만 1680 안에.
const App = () => {
  return (
    <main>
      <ProfileSection />
      <NewsletterSection />
      <PlacesSection />
    </main>
  );
};

export default App;
