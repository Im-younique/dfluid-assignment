import NewsletterSection from './sections/NewsletterSection'
import PlacesSection from './sections/PlacesSection'
import ProfileSection from './sections/ProfileSection'

// 섹션 컴포넌트는 기능 구현 단계에서 하나씩 채운다 (docs/PLAN.md 1. 폴더 구조)
const App = () => {
  return (
    <main className="mx-auto max-w-page">
      <ProfileSection />
      <NewsletterSection />
      <PlacesSection />
    </main>
  )
}

export default App
