import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProfileSection from './ProfileSection';

const namesInOrder = () =>
  screen.getAllByRole('listitem').map((item) => within(item).getByRole('heading').textContent);

describe('ProfileSection', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('섹션 제목과 프로필 카드 3개를 보여준다', () => {
    render(<ProfileSection />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Snap photos and share like\s*never before/ }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3);
  });

  it('LEARN MORE 버튼 3개가 각자 카드 이름으로 구분된다', () => {
    render(<ProfileSection />);
    expect(screen.getAllByRole('button', { name: 'Learn more' })).toHaveLength(3);
    for (const name of ['Sed ut perspiciatis', 'Lorem ipsum dolor', 'Nemo enim ipsam']) {
      expect(
        screen.getByRole('button', { name: 'Learn more', description: name }),
      ).toBeInTheDocument();
    }
  });

  it.each([
    {
      random: 0,
      expected: ['Lorem ipsum dolor', 'Nemo enim ipsam', 'Sed ut perspiciatis'],
    },
    {
      random: 0.999,
      expected: ['Sed ut perspiciatis', 'Lorem ipsum dolor', 'Nemo enim ipsam'],
    },
  ])('카드 순서는 난수에 따라 바뀐다 (random=$random)', ({ random, expected }) => {
    vi.spyOn(Math, 'random').mockReturnValue(random);
    render(<ProfileSection />);
    expect(namesInOrder()).toEqual(expected);
  });

  it('리렌더해도 처음 섞은 순서를 유지한다', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    const { rerender } = render(<ProfileSection />);
    const first = namesInOrder();
    randomSpy.mockReturnValue(0.999);
    rerender(<ProfileSection />);
    expect(namesInOrder()).toEqual(first);
  });
});
