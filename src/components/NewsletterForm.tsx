import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { validateEmail } from '../lib/validateEmail';
import Toast from './Toast';

type NewsletterFields = { email: string };

const ERROR_MESSAGE = 'Please enter a valid email!';
// 실제 발송·저장이 없으므로 [Demo]를 붙여 숨기지 않는다(DECISIONS R3). 표시 방식은 토스트(지원자 결정).
const SUCCESS_TITLE = '[Demo] Thanks for subscribing!';
const confirmEmailMessage = (email: string) =>
  `Please check ${email} to confirm your subscription.`;

const EMAIL_ID = 'newsletter-email';
const ERROR_ID = 'newsletter-email-error';

// 섹션 2 / R3: 뉴스레터 구독 폼. 기본·valid·invalid 세 상태(명세 @input validation).
const NewsletterForm = () => {
  // 구독한 주소. 있으면 토스트가 열린 상태(안내 문구에 주소를 보여 준다)
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  // Toast의 타이머 effect가 렌더마다 다시 시작되지 않도록 같은 함수를 유지한다
  const closeToast = useCallback(() => setSubscribedEmail(null), []);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitted },
  } = useForm<NewsletterFields>({
    // RHF 기본값과 같지만 동작을 코드에서 바로 읽을 수 있게 적는다: 제출할 때 첫 판정, 그 뒤로는 입력할 때마다 다시 판정.
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { email: '' },
  });

  const isInvalid = Boolean(errors.email);
  // 제출을 한 번 시도한 뒤(재검증 중)에 오류가 없으면 valid. 입력 전·첫 제출 전에는 기본 상태.
  const isValid = isSubmitted && !isInvalid;

  const handleValidSubmit = ({ email }: NewsletterFields) => {
    setSubscribedEmail(email.trim());
    reset(); // 값과 제출 상태를 모두 처음으로 → 테두리도 기본 상태로 돌아간다
  };

  return (
    <form noValidate onSubmit={handleSubmit(handleValidSubmit)} className="mx-auto max-w-form">
      <label
        htmlFor={EMAIL_ID}
        className="block font-exo text-control leading-natural font-bold text-on-image"
      >
        Subscribe to our newsletter
      </label>
      <div className="relative mt-label-gap">
        {/*
          테두리 색: 기본/valid는 삼항으로 하나만 고르고, invalid는 aria-invalid 속성 선택자로 덮는다
          (Tailwind는 변형 클래스를 기본 클래스보다 뒤에 생성해 aria-invalid 쪽이 이긴다).
        */}
        <input
          id={EMAIL_ID}
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          aria-invalid={isInvalid}
          aria-describedby={isInvalid ? ERROR_ID : undefined}
          className={`h-input-height w-full rounded-input border ${isValid ? 'border-valid' : 'border-on-image'} bg-input-bg pr-send-button pl-4 font-exo text-control text-on-image backdrop-blur-input placeholder:text-on-image focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-image aria-invalid:border-invalid`}
          {...register('email', {
            validate: (value) => validateEmail(value) || ERROR_MESSAGE,
            // 다시 입력하기 시작하면 이전 성공 안내는 지운다
            onChange: closeToast,
          })}
        />
        {/*
          invalid일 때 회색(흐리게) + aria-disabled. disabled 속성은 쓰지 않는다 — 포커스가 빠지지 않고,
          눌러도 검증이 다시 돌아 오류 문구와 입력창 포커스로 이유를 알려 준다.
        */}
        <button
          type="submit"
          aria-label="Subscribe"
          aria-disabled={isInvalid}
          className="absolute inset-y-0 right-0 flex w-send-button cursor-pointer items-center justify-center rounded-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-image aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
        >
          <img src="/images/icon-send.webp" alt="" className="size-send-icon" />
        </button>
      </div>
      {isInvalid && (
        <p
          id={ERROR_ID}
          role="alert"
          className="mt-2 font-exo text-control leading-natural text-invalid"
        >
          {errors.email?.message}
        </p>
      )}
      <Toast
        message={
          subscribedEmail === null ? null : (
            <>
              <span className="block font-bold">{SUCCESS_TITLE}</span>
              <span className="mt-1 block">{confirmEmailMessage(subscribedEmail)}</span>
            </>
          )
        }
        onClose={closeToast}
      />
    </form>
  );
};

export default NewsletterForm;
