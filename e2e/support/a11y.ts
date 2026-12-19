import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * 시안 링크 색 #18a0fb는 흰 배경 대비 2.81:1로 AA에 못 미치지만 시안 색을 유지하기로 했다.
 * 그래서 이 색을 쓰는 요소(LEARN MORE 버튼)만 색 대비 검사에서 빼고, 나머지 규칙은 예외 없이 검사한다.
 */
const LINK_CONTRAST_EXCEPTION = '[data-a11y-exception="link-contrast"]';

const summarize = (violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']) =>
  violations.map((violation) => ({
    rule: violation.id,
    help: violation.help,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }));

export const expectNoA11yViolations = async (page: Page) => {
  const allButContrast = await new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .disableRules(['color-contrast'])
    .analyze();

  const contrast = await new AxeBuilder({ page })
    .withRules(['color-contrast'])
    .exclude(LINK_CONTRAST_EXCEPTION)
    .analyze();

  expect(summarize([...allButContrast.violations, ...contrast.violations])).toEqual([]);
};
