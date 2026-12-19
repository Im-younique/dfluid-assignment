import { describe, expect, it } from 'vitest'
import { isStoredBackground } from './background'

const valid = {
  source: 'unsplash',
  url: 'https://images.unsplash.com/photo-1?w=1920&fm=webp',
  alt: 'green forest',
  authorName: 'Jane Doe',
  authorUrl: 'https://unsplash.com/@jane?utm_source=dfluid_assignment&utm_medium=referral',
}

describe('isStoredBackground', () => {
  it.each([
    { name: 'Unsplash', value: valid },
    {
      name: 'Picsum',
      value: {
        ...valid,
        source: 'picsum',
        url: 'https://picsum.photos/seed/abc/1920/1080',
        authorUrl: 'https://picsum.photos/',
      },
    },
    {
      name: 'Picsum 리다이렉트 호스트',
      value: { ...valid, url: 'https://fastly.picsum.photos/id/1/1920/1080.jpg' },
    },
    { name: '빈 alt', value: { ...valid, alt: '' } },
  ])('통과: $name', ({ value }) => {
    expect(isStoredBackground(value)).toBe(true)
  })

  it.each([
    { name: 'null', value: null },
    { name: '문자열', value: 'https://images.unsplash.com/a' },
    { name: '배열', value: [] },
    { name: '모르는 출처', value: { ...valid, source: 'flickr' } },
    { name: 'http 이미지', value: { ...valid, url: 'http://images.unsplash.com/a' } },
    {
      name: '허용 안 된 이미지 호스트',
      value: { ...valid, url: 'https://evil.example.com/a.jpg' },
    },
    {
      name: '호스트 흉내(서브도메인 속이기)',
      value: { ...valid, url: 'https://images.unsplash.com.evil.example.com/a' },
    },
    { name: 'https가 아닌 링크', value: { ...valid, authorUrl: 'data:text/html,hi' } },
    { name: '허용 안 된 작가 링크', value: { ...valid, authorUrl: 'https://evil.example.com/' } },
    { name: 'URL 형식 아님', value: { ...valid, url: 'not a url' } },
    { name: '작가 이름 빈 문자열', value: { ...valid, authorName: '  ' } },
    { name: 'alt 없음', value: { ...valid, alt: undefined } },
    { name: 'url 숫자', value: { ...valid, url: 42 } },
  ])('거부: $name', ({ value }) => {
    expect(isStoredBackground(value)).toBe(false)
  })
})
