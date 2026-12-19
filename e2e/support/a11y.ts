import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * 알려진 예외 — 지원자가 결정을 보류한 항목만 둔다 (docs/DECISIONS.md "보류 / 후속 작업").
 * 시안 링크 색 #18a0fb는 흰 배경 대비 2.81:1로 AA 미달. 시안 색으로 먼저 구현하고 화면을 본 뒤 결정하기로 보류.
 * 링크 색을 쓰는 요소(LEARN MORE 버튼)에 data-a11y-exception="link-contrast"를 붙이면 색 대비 검사에서만 빠진다.
 */
const LINK_CONTRAST_EXCEPTION = '[data-a11y-exception="link-contrast"]';

const summarize = (violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']) =>
  violations.map((violation) => ({
    rule: violation.id,
    help: violation.help,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }));

// WCAG 2.1 A·AA 기준 검사. 색 대비만 예외 요소를 빼고 따로 검사한다.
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
