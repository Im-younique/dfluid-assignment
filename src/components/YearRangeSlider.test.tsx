import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { INITIAL_ERAS, type Era } from '../lib/filterPlaces'
import { toBoundaries } from '../lib/yearEras'
import YearRangeSlider from './YearRangeSlider'

// 시안 상태: 첫 구간(1000~1300)만 선택
const DESIGN_ERAS: Era[] = INITIAL_ERAS.map((era) => ({ ...era, isSelected: era.id === 'era-1' }))

const lastEras = (handleChange: ReturnType<typeof vi.fn>): Era[] => handleChange.mock.lastCall?.[0]

// 핸들 키보드(방향키·Home/End)는 브라우저의 네이티브 range 동작이라 jsdom에는 없다 → e2e/year-range.spec.ts에서 확인.
// 여기서는 값이 바뀌었을 때(change 이벤트)와 구간 버튼을 눌렀을 때 컴포넌트가 어떻게 반응하는지 본다.
describe('YearRangeSlider (4핸들)', () => {
  it('이름 있는 그룹 안에 경계 핸들 4개와 구간 버튼 3개를 보여준다', () => {
    render(<YearRangeSlider eras={INITIAL_ERAS} onChange={() => {}} />)
    expect(screen.getByRole('group', { name: 'Filter by year' })).toBeInTheDocument()
    expect(screen.getAllByRole('slider').map((slider) => slider.getAttribute('value'))).toEqual([
      '1000',
      '1300',
      '1700',
      '2000',
    ])
    expect(screen.getByRole('slider', { name: 'Year boundary 2' })).toHaveValue('1300')
    expect(screen.getByRole('button', { name: 'Years 1000 to 1300' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('핸들 위에 경계 연도 숫자를 보여준다', () => {
    render(<YearRangeSlider eras={INITIAL_ERAS} onChange={() => {}} />)
    for (const year of ['1000', '1300', '1700', '2000']) {
      expect(screen.getByText(year)).toBeInTheDocument()
    }
  })

  it('구간 버튼의 눌림 상태는 선택 여부를 따른다(시안 상태)', () => {
    render(<YearRangeSlider eras={DESIGN_ERAS} onChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Years 1000 to 1300' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Years 1300 to 1700' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('구간 버튼을 누르면(클릭·키보드) 그 구간의 선택이 뒤집힌다', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<YearRangeSlider eras={INITIAL_ERAS} onChange={handleChange} />)

    await user.click(screen.getByRole('button', { name: 'Years 1300 to 1700' }))
    expect(lastEras(handleChange).map((era) => era.isSelected)).toEqual([true, false, true])

    screen.getByRole('button', { name: 'Years 1700 to 2000' }).focus()
    await user.keyboard(' ')
    expect(lastEras(handleChange).map((era) => era.isSelected)).toEqual([true, true, false])
  })

  it('가운데 핸들을 옮기면 양쪽 구간 경계가 함께 바뀐다', () => {
    const handleChange = vi.fn()
    render(<YearRangeSlider eras={INITIAL_ERAS} onChange={handleChange} />)
    fireEvent.change(screen.getByRole('slider', { name: 'Year boundary 2' }), {
      target: { value: '1450' },
    })
    expect(toBoundaries(lastEras(handleChange))).toEqual([1000, 1450, 1700, 2000])
  })

  it('핸들은 이웃 핸들을 넘지 못하고 100년 앞에서 멈춘다', () => {
    const handleChange = vi.fn()
    render(<YearRangeSlider eras={INITIAL_ERAS} onChange={handleChange} />)
    fireEvent.change(screen.getByRole('slider', { name: 'Year boundary 3' }), {
      target: { value: '1100' },
    })
    expect(toBoundaries(lastEras(handleChange))).toEqual([1000, 1300, 1400, 2000])
  })
})
