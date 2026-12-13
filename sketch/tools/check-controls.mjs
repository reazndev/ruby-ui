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
    localStorage.setItem('ru-speed', location.pathname === '/multi-select' ? '3' : '0');
    sessionStorage.setItem('ru-speed-chosen', '1');
  });

  async function demo(route, selector) {
    await page.goto(new URL(route, base).href);
    const control = page.locator('sc-page ' + selector).first();
    await control.waitFor();
    return control;
  }

  const destination = await demo('autocomplete', 'ruby-autocomplete:has(input[aria-label="Destination city"])');
  const city = destination.locator('input');
  const start = await city.boundingBox();
  await city.click();
  const label = destination.locator('.ruby-option-label').first();
  await label.waitFor();
  const icon = destination.locator('ruby-field > ruby-icon');
  assert.ok(Math.abs((await label.boundingBox()).x - (await icon.boundingBox()).x) < 1,
    'Text-only results start under the search icon');
  assert.equal((await city.boundingBox()).y, start.y, 'The input stays anchored as the tray opens');
  assert.ok((await destination.boundingBox()).height > start.height);
  assert.ok((await label.boundingBox()).y >= start.y + start.height);
  await city.press('Escape');
  await label.waitFor({ state: 'hidden' });

  const suggestions = page.locator('.ruby-pick-surface .ruby-option');
  const meta = page.locator('sc-page .meta strong');
  const confirmComposition = () => city.evaluate((input) =>
    input.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter', isComposing: true, bubbles: true, cancelable: true,
    })));
  await city.click();
  await city.press('Tab');
  await destination.getByRole('button', { name: 'Clear' }).press('Enter');
  await suggestions.first().filter({ hasText: 'Amsterdam' }).waitFor();
  assert.ok(await city.evaluate((el) => el === document.activeElement));
  assert.equal(await city.inputValue(), '');

  await city.fill('Lo');
  await suggestions.first().filter({ hasText: 'London' }).waitFor();
  assert.ok(await confirmComposition(), 'The input method can confirm its own text');
  assert.deepEqual(await meta.allTextContents(), ['Lo', '—', '—']);
  await city.press('Enter');
  await meta.nth(2).filter({ hasText: 'Lo' }).waitFor();
  assert.deepEqual(await meta.allTextContents(), ['Lo', '—', 'Lo']);
  await city.fill('Ber');
  await suggestions.first().filter({ hasText: 'Berlin' }).waitFor();
  await city.press('ArrowDown');
  await confirmComposition();
  assert.deepEqual(await meta.allTextContents(), ['Ber', '—', 'Lo']);
  await city.press('Enter');
  await meta.nth(1).filter({ hasText: 'Berlin' }).waitFor();
  assert.deepEqual(await meta.allTextContents(), ['Berlin', 'Berlin', 'Lo']);

  await city.fill('Lugano');
  await city.press('Tab');
  assert.equal(await city.inputValue(), 'Lugano', 'Tab preserves an unlisted city');
  await city.fill('To');
  await suggestions.filter({ hasText: 'Tokyo' }).click();
  await meta.nth(1).filter({ hasText: 'Tokyo' }).waitFor();
  await city.fill('Lo');
  await suggestions.first().waitFor();
  await city.press('Escape');
  await suggestions.first().waitFor({ state: 'hidden' });
  assert.equal(await city.inputValue(), 'Lo');
  await city.press('ArrowDown');
  await suggestions.first().waitFor();
  await city.press('Enter');
  await meta.nth(1).filter({ hasText: 'London' }).waitFor();

  const command = page.locator('ruby-autocomplete input[aria-label="Script command"]');
  await command.click();
  await suggestions.last().filter({ hasText: 'bench:legacy' }).waitFor();
  await command.press('ArrowUp');
  await command.press('Enter');
  await suggestions.first().waitFor({ state: 'hidden' });
  assert.equal(await command.inputValue(), 'tour:preview', 'ArrowUp skips the disabled last option');
  await command.fill('ship');
  await suggestions.filter({ hasText: 'deploy:production' }).click();
  await command.click();
  await suggestions.filter({ hasText: 'deploy:production' }).locator('ruby-option-content[data-checked]').waitFor();
  assert.equal(await suggestions.locator('ruby-check-mark').count(), 0, 'Command hints need no checkmark column');
  assert.equal(await command.inputValue(), 'deploy:production');
  await command.fill('zzzz');
  await page.getByText('No matching commands. You can enter your own.', { exact: true }).first().waitFor();
  await command.press('Escape');

  await page.locator('[aria-label="Motion speed"] button').filter({ hasText: 'Calm' }).click();
  await city.fill('');
  await suggestions.last().filter({ hasText: 'Zurich' }).waitFor();
  const closing = await destination.evaluate(async (host) => {
    const heightAnimation = () => host.getAnimations({ subtree: true })
      .find((animation) => animation.effect.getKeyframes()[0].height);
    await heightAnimation()?.finished;
    const viewport = host.querySelector('.ruby-scroll-viewport');
    viewport.scrollTop = viewport.scrollHeight;
    const scroll = viewport.scrollTop;
    const rows = host.querySelectorAll('.ruby-option');
    const last = rows[rows.length - 1];
    const left = last.querySelector('.ruby-option-label').getBoundingClientRect().left;
    last.click();
    for (let frame = 0; frame < 20; frame++) {
      await new Promise(requestAnimationFrame);
      if (heightAnimation()) return {
        overflow: getComputedStyle(host).overflowY,
        sameRows: [...rows].every((row) => row.isConnected),
        sameScroll: scroll > 0 && viewport.scrollTop === scroll,
        samePosition: last.querySelector('.ruby-option-label').getBoundingClientRect().left === left,
      };
    }
    throw new Error('The suggestion tray did not animate closed');
  });
  assert.equal(await city.inputValue(), 'Zurich');
  assert.equal(closing.overflow, 'visible', 'Closing the tray must not clip the input shadow');
  assert.ok(closing.sameRows && closing.sameScroll && closing.samePosition,
    'Picking a suggestion keeps the original rows in place throughout the fade');

  const email = await demo('input', 'ruby-field input');
  const field = page.locator('sc-page ruby-field').first();
  const fieldFocus = () => field.evaluate((el) => {
    const style = getComputedStyle(el);
    const token = (name) => style.getPropertyValue(name).trim();
    return {
      edge: token('--s-ring'),
      error: token('--s-ring') === token('--danger'),
      outline: token('--s-focus') === '1',
    };
  });
  await page.mouse.move(1, 1);
  const resting = await fieldFocus();
  await email.focus();
  assert.deepEqual(await fieldFocus(), { edge: resting.edge, error: false, outline: false });
  await page.emulateMedia({ contrast: 'more' });
  assert.equal((await fieldFocus()).outline, true);
  await page.emulateMedia({ contrast: 'no-preference' });
  await page.locator('sc-page ruby-switch').filter({ hasText: 'Error' }).first().click();
  await email.click();
  assert.equal((await fieldFocus()).error, true);

  const save = await demo('button', 'sc-section .preview button.ruby-btn');
  await save.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  const ring = save.locator(':scope > .ruby-shape-ring');
  assert.equal(await ring.evaluate((el) => getComputedStyle(el).opacity), '1');
  const target = await save.boundingBox();
  await page.keyboard.down('Space');
  const face = await save.locator(':scope > .ruby-shape').boundingBox();
  assert.ok(face.width < target.width, 'The button sinks on press');
  assert.deepEqual(await ring.boundingBox(), face, 'The focus ring follows the face');
  assert.deepEqual(await save.boundingBox(), target, 'The hit area stays fixed');
  await page.keyboard.up('Space');

  let padding;
  for (const [route, selector] of [
    ['button', '.ruby-btn[data-icon]'],
    ['copy-button', '.ruby-copy:not(.ruby-btn-only-icon)'],
    ['toggle-button', '.ruby-toggle:not(.ruby-btn-only-icon)'],
    ['hold-button', '.ruby-hold'],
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

  for (const [route, selector] of [['multi-select', 'ruby-multi-select'], ['tag-input', 'ruby-tag-input']]) {
    const field = await demo(route, selector + ':has(input:disabled):has(.ruby-chip)');
    assert.equal(await field.getByRole('button', { name: /^Remove/ }).count(), 0, route);
  }

  // Lock the field while removal is still animating. The selected chip must be usable again on unlock.
  const section = await demo('multi-select', 'sc-section[title="Tweak"]');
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
  const listbox = await demo('listbox', 'ruby-listbox');
  const styles = await listbox.evaluate(() =>
    Array.from(document.querySelectorAll('style'), (style) => style.textContent)
      .filter((css) => css.includes('.ruby-option-track')).join('\n'),
  );
  assert.ok(styles);
  const list = await demo('selectable-list', 'ruby-selectable-list[data-look=check]');
  await page.addStyleTag({ content: styles });
  const check = list.locator('[aria-selected=true] ruby-check-mark').first();
  await check.waitFor();
  assert.equal(await check.evaluate((el) => getComputedStyle(el).opacity), '1');
  assert.equal(await check.locator('.tick').evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset)), 0);

  for (const [route, selector] of [
    ['select', '.ruby-select'],
    ['date-picker', '.ruby-date-field'],
    ['color-picker', '.ruby-color-trigger'],
    ['combobox', '.ruby-combo-button'],
  ]) {
    const trigger = await demo(route, selector);
    const height = await trigger.evaluate((el) => {
      const after = getComputedStyle(el, '::after');
      return Math.max(el.offsetHeight, parseFloat(after.height) || 0);
    });
    assert.ok(height >= 40, route);
  }

  for (const [route, count] of [['slider', 3], ['select', 1]]) {
    const preview = await demo(route, '.tweak');
    const toggle = page.locator('sc-page ruby-switch').filter({ hasText: 'Disabled' });
    for (const expected of [count, 0]) {
      await toggle.click();
      const tree = await preview.ariaSnapshot();
      assert.equal(tree.match(/\[disabled\]/g)?.length ?? 0, expected, route);
    }
  }

  const viewport = page.viewportSize();
  await page.setViewportSize({ width: 844, height: 390 });
  for (const selector of ['.ruby-date-range-picker button', '.ruby-color-trigger']) {
    const route = selector.includes('date') ? 'date-range-picker' : 'color-picker';
    await (await demo(route, selector)).tap();
    const panel = page.locator('ruby-popover');
    await panel.waitFor();
    const rect = await panel.boundingBox();
    assert.ok(rect.y >= 0 && rect.y + rect.height <= page.viewportSize().height, route);
  }
  await page.setViewportSize(viewport);

  for (const type of ['meter', 'progress']) {
    const bar = await demo(type, `.ruby-${type}[data-variant=bar]`);
    const less = page.locator('sc-page').getByRole('button', { name: 'Less', exact: true });
    await less.evaluate((el) => { for (let i = 0; i < 10; i++) el.click(); });
    await page.locator(`.ruby-${type}[aria-valuenow="0"]`).first().waitFor();
    assert.equal(await bar.locator(`.ruby-${type}-fill`).evaluate((el) => getComputedStyle(el).opacity), '0', type);
  }
  // A highlight left far down the list must not keep a short search result offscreen.
  const nav = page.getByRole('navigation', { name: 'Pages' });
  const link = nav.locator('.ruby-side-item:visible').last();
  await link.scrollIntoViewIfNeeded();
  await link.hover();
  const highlight = nav.locator('.ruby-side-hover');
  await highlight.waitFor();
  assert.ok(Math.abs((await highlight.boundingBox()).y - (await link.boundingBox()).y) < 1);
  await page.getByRole('searchbox', { name: 'Search pages' }).fill('Accordion');
  await highlight.waitFor({ state: 'hidden' });
  assert.ok(await nav.evaluate((el) => el.scrollHeight === el.clientHeight));

  async function checkExampleForms() {
    const rename = await demo('dialog', 'button:has-text("Rename")');
    const name = page.getByRole('textbox', { name: 'Project name' });
    await rename.click();
    await name.fill('  Recipe notebook  ');
    await name.press('Enter');
    await name.waitFor({ state: 'hidden' });
    await rename.click();
    assert.equal(await name.inputValue(), 'Recipe notebook');
    await name.fill('Discard this edit');
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    await name.waitFor({ state: 'hidden' });
    await rename.click();
    assert.equal(await name.inputValue(), 'Recipe notebook');

    const auth = await demo('auth', 'app-auth-form');
    const email = auth.locator('input[type=email]');
    await email.fill('julie.ruby@example.com');
    await email.press('Enter');
    await auth.locator('input[type=email][readonly]').waitFor();
    const code = auth.locator('ruby-otp input');
    await code.pressSequentially('000000');
    await auth.locator('ruby-otp[aria-busy=true]').waitFor();
    await auth.locator('ruby-otp[data-invalid]').waitFor();
    assert.equal(await code.inputValue(), '');
    const thumb = await auth.locator('.ruby-otp-thumb').boundingBox();
    const firstCell = await auth.locator('.ruby-otp-cell').first().boundingBox();
    assert.ok(Math.abs(thumb.x + thumb.width / 2 - firstCell.x - firstCell.width / 2) < 1);
    await page.keyboard.type('123456');
    await email.waitFor();
  }
  await checkExampleForms();

  await page.goto(base);
  const search = page.getByRole('searchbox', { name: 'Search pages' });
  await search.waitFor();
  await page.keyboard.press('/');
  await page.keyboard.type('dialog');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/dialog');
  await page.locator('#sc-main:focus').waitFor();
  await page.keyboard.press('/');
  await page.keyboard.type('menu');
  assert.equal(await search.inputValue(), 'menu');

  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(base);
  await search.fill('foobar');
  await page.getByRole('button', { name: 'Open navigation' }).tap();
  await nav.locator('.ruby-side-item').first().waitFor();
  await page.locator('.palette-field').tap();
  const palette = page.locator('sc-site-palette-form ruby-field');
  await palette.waitFor();
  const panel = await page.locator('ruby-popover').boundingBox();
  const siteField = await palette.boundingBox();
  assert.ok(Math.abs(siteField.x * 2 + siteField.width - panel.x * 2 - panel.width) < 1);

  assert.deepEqual(errors, []);
  console.log('Shared control checks passed.');
} finally {
  await browser.close();
}
