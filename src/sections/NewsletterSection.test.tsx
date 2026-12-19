import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BACKGROUND_STORAGE_KEY } from '../lib/backgroundStorage';
import ToastProvider from '../components/ToastProvider';
import NewsletterSection from './NewsletterSection';

// 저장된 배경이 있으면 요청 없이 바로 쓰므로, 테스트는 저장값을 넣어 네트워크를 타지 않게 한다
const STORED = {
  source: 'unsplash',
  url: 'https://images.unsplash.com/photo-1?w=1920',
  alt: 'Forest',
  authorName: 'Jane Doe',
  authorUrl: 'https://unsplash.com/@jane?utm_source=Dfluid&utm_medium=referral',
};

describe('NewsletterSection', () => {
  beforeEach(() => {
    window.localStorage.setItem(BACKGROUND_STORAGE_KEY, JSON.stringify(STORED));
  });
  afterEach(() => {
    window.localStorage.clear();
  });

  it('제목으로 이름 붙은 섹션 안에 문구와 구독 폼을 보여준다', () => {
    render(<NewsletterSection />, { wrapper: ToastProvider });
    const section = screen.getByRole('region', { name: 'Sed ut perspiciatis unde omnis' });
    expect(section).toContainElement(
      screen.getByRole('heading', { level: 2, name: 'Sed ut perspiciatis unde omnis' }),
    );
    expect(section).toContainElement(screen.getByText(/^There are many variations/));
    expect(section).toContainElement(screen.getByText(/^Sed ut perspiciatis unde omnis iste/));
    expect(section).toContainElement(screen.getByLabelText('Subscribe to our newsletter'));
  });

  it('저장된 배경 사진과 작가 크레딧을 보여준다', () => {
    const { container } = render(<NewsletterSection />, { wrapper: ToastProvider });
    // 장식 이미지(alt="")라 역할로 찾을 수 없어 요소로 확인한다
    expect(container.querySelector('img[src^="https://images.unsplash.com/"]')).toHaveAttribute(
      'alt',
      '',
    );
    expect(screen.getByRole('link', { name: /^Jane Doe ?\(opens in new tab\)$/ })).toHaveAttribute(
      'href',
      STORED.authorUrl,
    );
  });

  it('사진을 못 불러오면 사진과 크레딧을 빼고(바탕색), 저장값을 지운다', () => {
    const { container } = render(<NewsletterSection />, { wrapper: ToastProvider });
    const backgroundImage = () =>
      container.querySelector('img[src^="https://images.unsplash.com/"]');
    const image = backgroundImage();
    if (!image) throw new Error('배경 이미지가 없습니다');

    fireEvent.error(image);

    expect(backgroundImage()).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Jane Doe/ })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(BACKGROUND_STORAGE_KEY)).toBeNull();
  });
});
