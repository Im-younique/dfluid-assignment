import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ContinentFilter from './ContinentFilter';

// 방향키 이동은 브라우저의 네이티브 라디오 동작이라 jsdom에는 없다 → e2e/places.spec.ts에서 확인.
describe('ContinentFilter', () => {
  it('이름 있는 그룹 안에 대륙 라디오 5개를 순서대로 보여준다', () => {
    render(<ContinentFilter value="All" onChange={() => {}} />);
    const group = screen.getByRole('group', { name: 'Filter by continent' });
    expect(group).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual([
      'All',
      'Asia',
      'Europe',
      'America',
      'Oceania',
    ]);
  });

  it('value에 해당하는 라디오만 선택돼 있다', () => {
    render(<ContinentFilter value="Europe" onChange={() => {}} />);
    expect(screen.getByRole('radio', { name: 'Europe' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'All' })).not.toBeChecked();
  });

  it('탭을 누르면 그 대륙으로 onChange를 부른다', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ContinentFilter value="All" onChange={handleChange} />);
    await user.click(screen.getByText('Oceania'));
    expect(handleChange).toHaveBeenCalledWith('Oceania');
  });

  it('Tab으로 들어오면 선택된 라디오에 포커스가 간다', async () => {
    const user = userEvent.setup();
    render(<ContinentFilter value="America" onChange={() => {}} />);
    await user.tab();
    expect(screen.getByRole('radio', { name: 'America' })).toHaveFocus();
  });
});
