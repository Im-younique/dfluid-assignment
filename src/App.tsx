import ToastProvider from './components/ToastProvider';
import NewsletterSection from './sections/NewsletterSection';
import PlacesSection from './sections/PlacesSection';
import ProfileSection from './sections/ProfileSection';

// 콘텐츠 폭(max-w-page)은 각 섹션이 정한다 — 섹션 2 배경은 화면 끝까지(풀블리드), 내용만 1680 안에.
// 토스트 스택은 앱에 하나(ToastProvider가 main 뒤에 그린다).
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
