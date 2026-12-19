import ToastProvider from './components/ToastProvider';
import NewsletterSection from './sections/NewsletterSection';
import PlacesSection from './sections/PlacesSection';
import ProfileSection from './sections/ProfileSection';

// 콘텐츠 폭(max-w-page)은 여기가 아니라 각 섹션이 정한다 — 섹션 2 배경은 화면 끝까지 채워야 해서.
const App = () => {
  return (
    <ToastProvider>
      <main>
        <ProfileSection />
        <NewsletterSection />
        <PlacesSection />
      </main>
    </ToastProvider>
  );
};

export default App;
