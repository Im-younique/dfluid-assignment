import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MAX_TOASTS } from '../lib/toastQueue';
import { EMAIL_MAX_LENGTH } from '../lib/validateEmail';
import ToastProvider from './ToastProvider';
import NewsletterForm from './NewsletterForm';

// 상태는 aria-invalid 속성으로 확인한다. toBeInvalid()는 브라우저 기본 검증(type="email")까지 보므로
// noValidate로 끈 기본 검증 결과와 섞여 앱의 판정만 따로 확인할 수 없다.
const setup = () => {
  const user = userEvent.setup();
  render(<NewsletterForm />, { wrapper: ToastProvider });
  return {
    user,
    input: screen.getByLabelText('Subscribe to our newsletter'),
    button: screen.getByRole('button', { name: 'Subscribe' }),
  };
};

describe('NewsletterForm', () => {
  it('처음에는 오류·성공 안내 없이 placeholder만 보인다', () => {
    const { input, button } = setup();
    expect(input).toHaveAttribute('placeholder', 'Enter your email');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(button).not.toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('제출 전에는 잘못된 값을 입력해도 오류를 보이지 않는다(onSubmit 모드)', async () => {
    const { user, input } = setup();
    await user.type(input, 'emaildomaincom');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('잘못된 값으로 Enter 제출하면 오류 문구를 입력창에 연결하고 전송 버튼을 비활성처럼 표시한다', async () => {
    const { user, input, button } = setup();
    await user.type(input, 'emaildomaincom{Enter}');

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid email!');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Please enter a valid email!');
    expect(input).toHaveFocus();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  it('너무 긴 주소는 형식 오류와 다른 문구로 알리고, 254자까지는 받는다', async () => {
    const { user, input } = setup();
    const domain = '@example.com';
    await user.click(input);
    await user.paste(`${'a'.repeat(EMAIL_MAX_LENGTH + 1 - domain.length)}${domain}`);
    await user.keyboard('{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Email is too long.');
    expect(input).toHaveAccessibleDescription('Email is too long.');

    await user.keyboard('{Backspace}'); // 254자 — 끝의 m을 지워 .co가 되어도 형식이 맞다
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('오류 뒤에 올바르게 고치면 입력하는 즉시 오류가 사라진다(onChange 재검증)', async () => {
    const { user, input, button } = setup();
    await user.type(input, 'user{Enter}');
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(input, '@example.com');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(button).toHaveAttribute('aria-disabled', 'false');
  });

  it('올바른 값을 버튼으로 제출하면 [Demo] 성공 토스트에 확인할 주소를 보여 주고 입력을 비운다', async () => {
    const { user, input, button } = setup();
    await user.type(input, 'email@domain.com');
    await user.click(button);

    const status = screen.getByRole('region', { name: 'Notifications' });
    expect(status).toHaveTextContent('[Demo] Thanks for subscribing!');
    expect(status).toHaveTextContent('Please check email@domain.com to confirm your subscription.');
    expect(input).toHaveValue('');
    expect(button).toHaveFocus(); // 토스트가 포커스를 가져가지 않는다(누른 버튼에 그대로)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('앞뒤 공백은 잘라서 검증·안내한다', async () => {
    const { user, input } = setup();
    await user.type(input, '  email@domain.com  {Enter}');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(
      'Please check email@domain.com to confirm your subscription.',
    );
  });

  it('성공 뒤 다시 입력해도 토스트는 그대로 둔다', async () => {
    const { user, input } = setup();
    await user.type(input, 'user@example.com{Enter}');
    await user.type(input, 'a');
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(
      'Thanks for subscribing!',
    );
  });

  it(`여러 번 구독하면 토스트가 쌓이고, ${MAX_TOASTS}개를 넘으면 가장 오래된 것부터 사라진다`, async () => {
    const { user, input } = setup();
    for (const name of ['a', 'b', 'c', 'd']) await user.type(input, `${name}@example.com{Enter}`);

    const status = screen.getByRole('region', { name: 'Notifications' });
    // 가장 오래된 a는 사라지는 중(inert)이라 스크린리더에서 빠지고, 나머지 3개는 순서대로 남는다
    expect(screen.getByText(/a@example\.com/).closest('[inert]')).not.toBeNull();
    for (const name of ['b', 'c', 'd']) {
      expect(screen.getByText(new RegExp(`${name}@example\\.com`)).closest('[inert]')).toBeNull();
    }
    expect(status).toHaveTextContent(/b@example.*c@example.*d@example/);
  });
});
