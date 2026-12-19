import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import YearRangeSlider from './YearRangeSlider';

// 키보드(방향키·Home/End)는 브라우저의 네이티브 range 동작이라 jsdom에는 없다 → e2e/year-range.spec.ts에서 확인.
// 여기서는 값이 바뀌었을 때(change 이벤트) 컴포넌트가 어떻게 반응하는지 본다.
describe('YearRangeSlider', () => {
  it('이름 있는 그룹 안에 시작·끝 연도 슬라이더를 보여준다', () => {
    render(<YearRangeSlider from={1000} to={2000} onChange={() => {}} />);
    expect(screen.getByRole('group', { name: 'Filter by year' })).toBeInTheDocument();
    const start = screen.getByRole('slider', { name: 'Start year' });
    const end = screen.getByRole('slider', { name: 'End year' });
    expect(start).toHaveValue('1000');
    expect(end).toHaveValue('2000');
    expect(start).toHaveAttribute('aria-valuetext', '1000 to 2000');
  });

  it('핸들 위에 선택한 연도 숫자를 보여준다', () => {
    render(<YearRangeSlider from={1200} to={1800} onChange={() => {}} />);
    expect(screen.getByText('1200')).toBeInTheDocument();
    expect(screen.getByText('1800')).toBeInTheDocument();
  });

  it('시작 연도를 바꾸면 새 시작과 기존 끝으로 onChange를 부른다', () => {
    const handleChange = vi.fn();
    render(<YearRangeSlider from={1000} to={2000} onChange={handleChange} />);
    fireEvent.change(screen.getByRole('slider', { name: 'Start year' }), {
      target: { value: '1300' },
    });
    expect(handleChange).toHaveBeenCalledWith(1300, 2000);
  });

  it('끝 연도를 바꾸면 기존 시작과 새 끝으로 onChange를 부른다', () => {
    const handleChange = vi.fn();
    render(<YearRangeSlider from={1000} to={2000} onChange={handleChange} />);
    fireEvent.change(screen.getByRole('slider', { name: 'End year' }), {
      target: { value: '1700' },
    });
    expect(handleChange).toHaveBeenCalledWith(1000, 1700);
  });

  it('핸들은 서로를 넘어가지 못한다', () => {
    const handleChange = vi.fn();
    render(<YearRangeSlider from={1400} to={1600} onChange={handleChange} />);
    fireEvent.change(screen.getByRole('slider', { name: 'Start year' }), {
      target: { value: '1900' },
    });
    expect(handleChange).toHaveBeenLastCalledWith(1600, 1600);
    fireEvent.change(screen.getByRole('slider', { name: 'End year' }), {
      target: { value: '1100' },
    });
    expect(handleChange).toHaveBeenLastCalledWith(1400, 1400);
  });
});
