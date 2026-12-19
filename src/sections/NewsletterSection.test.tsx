import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import NewsletterSection from './NewsletterSection'

describe('NewsletterSection', () => {
  it('제목으로 이름 붙은 섹션 안에 문구와 구독 폼을 보여준다', () => {
    render(<NewsletterSection />)
    const section = screen.getByRole('region', { name: 'Sed ut perspiciatis unde omnis' })
    expect(section).toContainElement(
      screen.getByRole('heading', { level: 2, name: 'Sed ut perspiciatis unde omnis' }),
    )
    expect(section).toContainElement(screen.getByText(/^There are many variations/))
    expect(section).toContainElement(screen.getByText(/^Sed ut perspiciatis unde omnis iste/))
    expect(section).toContainElement(screen.getByLabelText('Subscribe to our newsletter'))
  })
})
