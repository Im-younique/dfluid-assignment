import { useForm } from 'react-hook-form';
import { useToast } from '../hooks/useToast';
import { EMAIL_MAX_LENGTH, validateEmail } from '../lib/validateEmail';

type NewsletterFields = { email: string };

const ERROR_MESSAGE = 'Please enter a valid email!';
// 시안에 없는 문구 — 형식 오류와 같은 문구면 무엇을 고칠지 알 수 없다. 숫자는 사용자에게 의미가 없어 뺐다.
const TOO_LONG_MESSAGE = 'Email is too long.';
// 실제 발송·저장이 없으므로 [Demo]를 붙여 숨기지 않는다.
const SUCCESS_TITLE = '[Demo] Thanks for subscribing!';
const confirmEmailMessage = (email: string) =>
  `Please check ${email} to confirm your subscription.`;

const EMAIL_ID = 'newsletter-email';
const ERROR_ID = 'newsletter-email-error';

const NewsletterForm = () => {
  const showToast = useToast();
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
  // 판정은 첫 제출부터라, 그 전에는 오류가 없어도 valid가 아니라 기본 상태다.
  const isValid = isSubmitted && !isInvalid;

  const handleValidSubmit = ({ email }: NewsletterFields) => {
    showToast(
      <>
        <span className="block font-bold">{SUCCESS_TITLE}</span>
        <span className="mt-1 block">{confirmEmailMessage(email)}</span>
      </>,
    );
    reset(); // 제출 상태까지 지워야 테두리도 기본 상태로 돌아간다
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
            // 검증·제출 모두 앞뒤 공백을 자른 값으로(브라우저도 자르지만 한 번 더 지키는 가드)
            setValueAs: (value: string) => value.trim(),
            // maxLength 속성은 쓰지 않는다 — 붙여 넣은 값을 말없이 잘라 틀린 주소가 통과할 수 있다. RHF는 길이를 validate보다 먼저 본다.
            maxLength: { value: EMAIL_MAX_LENGTH, message: TOO_LONG_MESSAGE },
            validate: (value) => validateEmail(value) || ERROR_MESSAGE,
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
          className="mt-2 font-exo text-control leading-natural text-invalid text-shadow-on-image"
        >
          {errors.email?.message}
        </p>
      )}
    </form>
  );
};

export default NewsletterForm;
