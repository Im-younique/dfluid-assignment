import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type * as PlacesModule from '../data/places';
import PlacesSection from './PlacesSection';

// 실제 데이터는 대륙마다 1개 이상이라 대륙만으로는 결과 없음이 안 나온다(연도 슬라이더로 만드는 흐름은 e2e/year-range.spec.ts).
// 그래서 Oceania 장소를 뺀 데이터로 바꿔 "Oceania 선택 → 결과 없음"을 만든다.
vi.mock('../data/places', async (importOriginal) => {
  const original = await importOriginal<typeof PlacesModule>();
  return {
    ...original,
    PLACES: original.PLACES.filter((place) => place.continent !== 'Oceania'),
  };
});

const cardTitles = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);

describe('PlacesSection', () => {
  it('처음에는 모든 카드와 결과 개수를 보여준다', () => {
    render(<PlacesSection />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Duis tincidunt ut ligula vitae mollis.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
    expect(cardTitles()).toHaveLength(7);
    expect(screen.getByText('7 places found in all continents, 1000 to 2000')).toBeInTheDocument();
  });

  it('대륙을 고르면 그 대륙 카드만 남고 개수 안내가 바뀐다', async () => {
    const user = userEvent.setup();
    render(<PlacesSection />);
    await user.click(screen.getByRole('radio', { name: 'Asia' }));
    expect(cardTitles()).toEqual(['India, Taj Mahal', 'China, Forbidden City']);
    expect(await screen.findByText('2 places found in Asia, 1000 to 2000')).toBeInTheDocument(); // 개수 안내는 debounce 뒤에 바뀌어 기다린다
  });

  it('대륙을 바꿔 개수가 같아도 안내 문구가 바뀐다', async () => {
    const user = userEvent.setup();
    render(<PlacesSection />);
    await user.click(screen.getByRole('radio', { name: 'Asia' }));
    expect(await screen.findByText('2 places found in Asia, 1000 to 2000')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'America' }));
    expect(await screen.findByText('2 places found in America, 1000 to 2000')).toBeInTheDocument();
  });

  it('결과가 없으면 안내와 초기화 버튼을 보여주고, 초기화하면 처음 상태로 돌아간다', async () => {
    const user = userEvent.setup();
    render(<PlacesSection />);
    await user.click(screen.getByRole('radio', { name: 'Oceania' }));

    expect(cardTitles()).toEqual([]);
    expect(screen.getByText('No places match your filters.')).toBeInTheDocument();
    expect(await screen.findByText('0 places found in Oceania, 1000 to 2000')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));

    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
    expect(cardTitles()).toHaveLength(7);
    expect(screen.queryByRole('button', { name: 'Reset filters' })).not.toBeInTheDocument();
    // 사라진 버튼 대신 섹션 제목으로 포커스를 옮긴다
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  });
});
