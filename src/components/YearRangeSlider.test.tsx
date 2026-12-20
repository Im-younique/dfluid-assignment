import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import YearRangeSlider from './YearRangeSlider';

const labelOrder = () => screen.getAllByText(/^\d{4}$/).map((label) => label.textContent);

// 키보드(방향키·Home/End)는 브라우저의 네이티브 range 동작이라 jsdom에는 없다 → e2e/year-range.spec.ts에서 확인.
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

  it('위에 있는 핸들의 숫자를 나중에 그려 겹칠 때 그 숫자가 보이게 한다', () => {
    // 왼쪽 절반: 끝 핸들이 위
    const { rerender } = render(<YearRangeSlider from={1460} to={1500} onChange={() => {}} />);
    expect(labelOrder()).toEqual(['1460', '1500']);

    // 오른쪽 절반: 시작 핸들이 위
    rerender(<YearRangeSlider from={1600} to={1640} onChange={() => {}} />);
    expect(labelOrder()).toEqual(['1640', '1600']);
  });

  it('잡은 핸들의 숫자가 위로 온다(끄는 동안 다른 숫자에 가려지지 않게)', () => {
    render(<YearRangeSlider from={1460} to={1500} onChange={() => {}} />);
    const start = screen.getByRole('slider', { name: 'Start year' });
    const end = screen.getByRole('slider', { name: 'End year' });

    fireEvent.pointerDown(start);
    expect(labelOrder()).toEqual(['1500', '1460']);
    expect(start).toHaveClass('z-10');

    fireEvent.focus(end);
    expect(labelOrder()).toEqual(['1460', '1500']);
    expect(start).not.toHaveClass('z-10');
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
