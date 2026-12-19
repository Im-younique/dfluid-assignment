import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { StoredBackground } from '../../shared/background';
import { createPicsumBackground } from '../lib/picsumBackground';
import PhotoCredit from './PhotoCredit';

const unsplashBackground: StoredBackground = {
  source: 'unsplash',
  url: 'https://images.unsplash.com/photo-1',
  alt: 'green forest',
  authorName: 'Jane Doe',
  authorUrl: 'https://unsplash.com/@jane?utm_source=Dfluid&utm_medium=referral',
};

describe('PhotoCredit', () => {
  it('Unsplash 사진은 작가와 Unsplash를 링크로 표기한다', () => {
    render(<PhotoCredit background={unsplashBackground} />);

    expect(screen.getByText(/Photo by/)).toHaveTextContent(
      'Photo by Jane Doe (opens in new tab) on Unsplash (opens in new tab)',
    );
    expect(screen.getByRole('link', { name: /^Jane Doe ?\(opens in new tab\)$/ })).toHaveAttribute(
      'href',
      unsplashBackground.authorUrl,
    );
    const unsplashLink = screen.getByRole('link', { name: /^Unsplash ?\(opens in new tab\)$/ });
    expect(unsplashLink).toHaveAttribute('href', expect.stringContaining('utm_medium=referral'));
    expect(unsplashLink).toHaveAttribute('target', '_blank');
    expect(unsplashLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('Picsum 대체 이미지는 Lorem Picsum을 표기한다', () => {
    render(<PhotoCredit background={createPicsumBackground(() => 0)} />);

    expect(screen.getByText(/Photo from/)).toHaveTextContent(
      'Photo from Lorem Picsum (opens in new tab)',
    );
    expect(
      screen.getByRole('link', { name: /^Lorem Picsum ?\(opens in new tab\)$/ }),
    ).toHaveAttribute('href', 'https://picsum.photos/');
    expect(screen.queryByRole('link', { name: /Unsplash/ })).not.toBeInTheDocument();
  });
});
