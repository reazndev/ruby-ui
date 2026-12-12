// Run against the showcase with node sketch/tools/check-controls.mjs [base-url].
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2] ?? 'http://localhost:4200';
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
try {
  const page = await browser.newPage({ hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('ru-speed', location.pathname === '/pick-multi-select' ? '3' : '0');
    sessionStorage.setItem('ru-speed-chosen', '1');
  });

  async function demo(route, selector) {
    await page.goto(new URL(route, base).href);
    const control = page.locator('sc-page ' + selector).first();
    await control.waitFor();
    return control;
  }

  let padding;
  for (const [route, selector] of [
    ['act-button', '.ruby-btn[data-icon]'],
    ['act-copy-button', '.ruby-copy:not(.ruby-btn-only-icon)'],
    ['act-toggle-button', '.ruby-toggle:not(.ruby-btn-only-icon)'],
    ['act-hold-button', '.ruby-hold'],
  ]) {
    const button = await demo(route, selector + '[data-size=md]');
    await button.locator('.ruby-btn-body ruby-icon').first().waitFor();
    const actual = await button.evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.paddingLeft, style.paddingRight];
    });
    padding ??= actual;
    assert.deepEqual(actual, padding, route);
  }

  for (const [route, selector] of [['pick-multi-select', 'ruby-multi-select'], ['ext-tag-input', 'ruby-tag-input']]) {
    const field = await demo(route, selector + ':has(input:disabled):has(.ruby-chip)');
    assert.equal(await field.getByRole('button', { name: /^Remove/ }).count(), 0, route);
  }

  // Lock the field while removal is still animating. The selected chip must be usable again on unlock.
  const section = await demo('pick-multi-select', 'sc-section[title="Tweak"]');
  const multi = section.locator('ruby-multi-select');
  await multi.locator('input').click();
  await page.locator('.ruby-pick-surface .ruby-option').first().click();
  await page.keyboard.press('Escape');
  const chip = multi.locator('ruby-chip').first();
  await chip.waitFor();
  await section.evaluate((el) => {
    el.querySelector('.ruby-chip-x').click();
    [...el.querySelectorAll('ruby-switch')].find((toggle) => toggle.textContent.includes('Disabled')).click();
  });
  await multi.locator('input:disabled').waitFor();
  await chip.evaluate((el) => Promise.allSettled(el.getAnimations().map((a) => a.finished)));
  assert.ok(await chip.evaluate((el) => el.offsetWidth > 0 && getComputedStyle(el).opacity === '1'));
  await section.locator('ruby-switch').filter({ hasText: 'Disabled' }).click();
  await chip.locator('.ruby-chip-x').click();
  await chip.waitFor({ state: 'detached' });

  // Apply both lazy stylesheets to one document. A shared selector used to hide the selected rows' marks.
  const listbox = await demo('pick-listbox', 'ruby-listbox');
  const styles = await listbox.evaluate(() =>
    Array.from(document.querySelectorAll('style'), (style) => style.textContent)
      .filter((css) => css.includes('.ruby-option-track')).join('\n'),
  );
  assert.ok(styles);
  const list = await demo('data-selectable-list', 'ruby-selectable-list[data-look=check]');
  await page.addStyleTag({ content: styles });
  const check = list.locator('[aria-selected=true] ruby-check-mark').first();
  await check.waitFor();
  assert.equal(await check.evaluate((el) => getComputedStyle(el).opacity), '1');
  assert.equal(await check.locator('.tick').evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset)), 0);

  for (const [route, selector] of [
    ['pick-select', '.ruby-select'],
    ['pick-date-picker', '.ruby-date-field'],
    ['pick-color', '.ruby-color-trigger'],
    ['pick-combobox', '.ruby-combo-button'],
  ]) {
    const trigger = await demo(route, selector);
    const height = await trigger.evaluate((el) => {
      const after = getComputedStyle(el, '::after');
      return Math.max(el.offsetHeight, parseFloat(after.height) || 0);
    });
    assert.ok(height >= 40, route);
  }

  for (const type of ['meter', 'progress']) {
    const bar = await demo('disp-' + type, `.ruby-${type}[data-variant=bar]`);
    const less = page.locator('sc-page').getByRole('button', { name: 'Less', exact: true });
    await less.evaluate((el) => { for (let i = 0; i < 10; i++) el.click(); });
    await page.locator(`.ruby-${type}[aria-valuenow="0"]`).first().waitFor();
    assert.equal(await bar.locator(`.ruby-${type}-fill`).evaluate((el) => getComputedStyle(el).opacity), '0', type);
  }
  assert.deepEqual(errors, []);
  console.log('Shared control checks passed.');
} finally {
  await browser.close();
}
