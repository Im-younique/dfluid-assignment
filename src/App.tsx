// 섹션 컴포넌트는 기능 구현 단계에서 하나씩 채운다 (docs/PLAN.md 1. 폴더 구조)
const App = () => {
  return (
    <main className="mx-auto max-w-page">
      <section
        aria-labelledby="profiles-title"
        className="px-page-x pt-section-top pb-section1-bottom"
      >
        <h1 id="profiles-title" className="max-w-title font-exo text-title">
          Snap photos and share like never before
        </h1>
      </section>
    </main>
  )
}

export default App
