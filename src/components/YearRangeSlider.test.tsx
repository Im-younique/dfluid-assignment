import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import YearRangeSlider from './YearRangeSlider'

// 실제 사용처처럼 값을 상태로 들고 있는 감싸기. onChange 호출도 함께 확인한다.
const ControlledSlider = ({
  initial,
  onChange,
}: {
  initial: [number, number]
  onChange: (from: number, to: number) => void
}) => {
  const [[from, to], setRange] = useState(initial)
  return (
    <YearRangeSlider
      from={from}
      to={to}
      onChange={(nextFrom, nextTo) => {
        setRange([nextFrom, nextTo])
        onChange(nextFrom, nextTo)
      }}
    />
  )
}

const startHandle = () => screen.getByRole('slider', { name: 'Start year' })
const endHandle = () => screen.getByRole('slider', { name: 'End year' })

// 포인터 드래그는 레이아웃(getBoundingClientRect)이 필요해 jsdom에서는 확인하지 않는다 → e2e/year-range.spec.ts.
describe('YearRangeSlider', () => {
  it('이름 있는 그룹 안에 시작·끝 핸들 2개를 보여주고, 핸들 안에 연도를 표시한다', () => {
    render(<YearRangeSlider from={1300} to={1700} onChange={() => {}} />)
    expect(screen.getByRole('group', { name: 'Filter by year' })).toBeInTheDocument()
    expect(startHandle()).toHaveTextContent('1300')
    expect(endHandle()).toHaveTextContent('1700')
  })

  it('각 핸들의 aria 값은 다른 핸들까지로 범위가 제한된다', () => {
    render(<YearRangeSlider from={1300} to={1700} onChange={() => {}} />)
    expect(startHandle()).toHaveAttribute('aria-valuemin', '1000')
    expect(startHandle()).toHaveAttribute('aria-valuemax', '1700')
    expect(startHandle()).toHaveAttribute('aria-valuenow', '1300')
    expect(startHandle()).toHaveAttribute('aria-valuetext', '1300')
    expect(endHandle()).toHaveAttribute('aria-valuemin', '1300')
    expect(endHandle()).toHaveAttribute('aria-valuemax', '2000')
    expect(endHandle()).toHaveAttribute('aria-valuenow', '1700')
  })

  it('Tab으로 시작 → 끝 핸들 순서로 포커스가 간다', async () => {
    const user = userEvent.setup()
    render(<YearRangeSlider from={1000} to={2000} onChange={() => {}} />)
    await user.tab()
    expect(startHandle()).toHaveFocus()
    await user.tab()
    expect(endHandle()).toHaveFocus()
  })

  it('방향키·PageUp/PageDown으로 값을 바꾸고 onChange를 부른다', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<ControlledSlider initial={[1000, 2000]} onChange={handleChange} />)

    startHandle().focus()
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowUp}')
    expect(handleChange).toHaveBeenLastCalledWith(1003, 2000)
    await user.keyboard('{PageUp}{ArrowLeft}')
    expect(handleChange).toHaveBeenLastCalledWith(1102, 2000)
    expect(startHandle()).toHaveAttribute('aria-valuenow', '1102')

    endHandle().focus()
    await user.keyboard('{PageDown}{ArrowDown}')
    expect(handleChange).toHaveBeenLastCalledWith(1102, 1899)
    expect(endHandle()).toHaveTextContent('1899')
  })

  it('Home/End는 그 핸들이 갈 수 있는 끝(다른 핸들 위치)까지 간다', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<ControlledSlider initial={[1300, 1700]} onChange={handleChange} />)

    startHandle().focus()
    await user.keyboard('{End}')
    expect(handleChange).toHaveBeenLastCalledWith(1700, 1700)
    await user.keyboard('{Home}')
    expect(handleChange).toHaveBeenLastCalledWith(1000, 1700)

    endHandle().focus()
    await user.keyboard('{Home}')
    expect(handleChange).toHaveBeenLastCalledWith(1000, 1000)
  })

  it('두 핸들은 교차하지 않는다: 같은 값에서 더 밀면 onChange를 부르지 않는다', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<ControlledSlider initial={[1500, 1500]} onChange={handleChange} />)

    startHandle().focus()
    await user.keyboard('{ArrowRight}{PageUp}{End}')
    endHandle().focus()
    await user.keyboard('{ArrowLeft}{PageDown}{Home}')

    expect(handleChange).not.toHaveBeenCalled()
    expect(startHandle()).toHaveAttribute('aria-valuenow', '1500')
    expect(endHandle()).toHaveAttribute('aria-valuenow', '1500')
  })

  it('양 끝(1000·2000)을 넘지 않는다', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<ControlledSlider initial={[1000, 2000]} onChange={handleChange} />)

    startHandle().focus()
    await user.keyboard('{ArrowLeft}{PageDown}')
    endHandle().focus()
    await user.keyboard('{ArrowRight}{PageUp}')

    expect(handleChange).not.toHaveBeenCalled()
  })
})
