// PRPs/prds/stage-5-extras.prd.md AC-1 Opening and closing the palette (every page, keyboard and nav button)
// PRPs/prds/stage-5-extras.prd.md AC-2 Commands (the list, and what each command does)
// PRPs/prds/stage-5-extras.prd.md AC-3 Keyboard operation (combobox)
// PRPs/prds/stage-5-extras.prd.md AC-4 Fuzzy search (ranking, the empty state, the live count)
// These specs run on the final page (a saved infinity speed) so they exercise the palette alone; the build-related
// behaviors (Esc not skipping, Run all, Replay, the collapsed dock) are in palette-build.spec.ts.
import { expect, test } from '@playwright/test';
import { PROFILE } from './support/home';
import { useInstantBuild } from './support/runtime';
import {
  BUILD_COMMAND_LABELS,
  PALETTE_LABELS_HOME,
  activeLabel,
  dialogOpen,
  focusedId,
  optionLabels,
} from './support/palette';

test.use({ viewport: { width: 1280, height: 800 } });

test.beforeEach(async ({ page }) => {
  await useInstantBuild(page);
});

const openWithKeyboard = async (
  page: import('@playwright/test').Page,
): Promise<void> => {
  await page.keyboard.press('Control+K');
  await expect.poll(() => dialogOpen(page, 'command-palette')).toBe(true);
};

test.describe('opening and closing', () => {
  test('Ctrl + K opens a modal dialog with the combobox focused and the full list', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    const input = page.locator('#palette-input');
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('role', 'combobox');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const controls = await input.getAttribute('aria-controls');
    expect(controls).toBe('palette-listbox');
    await expect(page.locator(`#${controls}`)).toHaveAttribute(
      'role',
      'listbox',
    );
    expect(
      await page.evaluate(() =>
        document.getElementById('command-palette')?.matches(':modal'),
      ),
    ).toBe(true);
    expect(await optionLabels(page)).toEqual(PALETTE_LABELS_HOME);
  });

  test("prevents the browser's own Ctrl + K action", async ({ page }) => {
    await page.goto('/');
    const prevented = await page.evaluate(() => {
      const event = new KeyboardEvent('keydown', {
        key: 'k',
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(prevented).toBe(true);
  });

  test('Esc closes it and a second Ctrl + K closes it, returning focus to the body', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.press('Escape');
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    // The browser's focus fixup after a close is asynchronous, so poll for the body.
    const active = () => page.evaluate(() => document.activeElement?.tagName);
    await expect.poll(active).toBe('BODY');

    await openWithKeyboard(page);
    await page.keyboard.press('Control+K');
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    await expect.poll(active).toBe('BODY');
  });

  test('the nav button opens it and Esc returns focus to the button', async ({
    page,
  }) => {
    await page.goto('/');
    const button = page.getByRole('button', {
      name: 'Command palette (Ctrl K)',
    });
    await button.click();
    await expect.poll(() => dialogOpen(page, 'command-palette')).toBe(true);
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.keyboard.press('Escape');
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    await expect(button).toBeFocused();
  });

  test('a click on the backdrop closes it', async ({ page }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.mouse.click(8, 790);
    await expect.poll(() => dialogOpen(page, 'command-palette')).toBe(false);
  });

  for (const path of ['/projects/relay/', '/nope']) {
    test(`opens from the keyboard and the nav button on ${path}, without the build commands`, async ({
      page,
    }) => {
      await page.goto(path);
      await openWithKeyboard(page);
      const labels = await optionLabels(page);
      expect(labels).toEqual(
        PALETTE_LABELS_HOME.filter((l) => !BUILD_COMMAND_LABELS.includes(l)),
      );
      await page.keyboard.press('Escape');
      expect(await dialogOpen(page, 'command-palette')).toBe(false);

      await page
        .getByRole('button', { name: 'Command palette (Ctrl K)' })
        .click();
      await expect.poll(() => dialogOpen(page, 'command-palette')).toBe(true);
      await expect(page.locator('#palette-input')).toBeFocused();
    });
  }
});

test.describe('commands', () => {
  test('Go to <section> moves to the section and leaves the next Tab inside it', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.type('go to contact');
    await page.keyboard.press('Enter');
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    await expect
      .poll(() => page.evaluate(() => location.hash))
      .toBe('#contact');
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(200);
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(
        () => document.activeElement?.closest('#contact') !== null,
      ),
    ).toBe(true);
  });

  test('Go to <section> on a project page navigates to the home section', async ({
    page,
  }) => {
    await page.goto('/projects/relay/');
    await openWithKeyboard(page);
    await page.keyboard.type('go to stack');
    await page.keyboard.press('Enter');
    await page.waitForURL(/\/#stack$/);
  });

  test('Open project: <name> opens that project page in the same tab', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.type('rel');
    await page.keyboard.press('Enter');
    await page.waitForURL(/\/projects\/relay\/?$/);
    expect(context.pages()).toHaveLength(1);
  });

  for (const [query, target] of [
    ['github', PROFILE.github],
    ['linkedin', PROFILE.linkedin],
  ] as const) {
    test(`Open ${query} navigates the same tab to the profile link`, async ({
      page,
      context,
    }) => {
      await page.route(/github\.com|linkedin\.com/, (route) =>
        route.fulfill({ contentType: 'text/html', body: '<p>external</p>' }),
      );
      await page.goto('/');
      await openWithKeyboard(page);
      await page.keyboard.type(`open ${query}`);
      await page.keyboard.press('Enter');
      await page.waitForURL((url) => url.href.startsWith(target));
      expect(context.pages()).toHaveLength(1);
    });
  }

  test('Theme: Daylight sets the theme, the color scheme, the stored choice and the toggle', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.type('theme: day');
    await page.keyboard.press('Enter');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'daylight');
    expect(await html.evaluate((el) => el.style.colorScheme)).toBe('light');
    expect(await page.evaluate(() => localStorage.getItem('sp-theme'))).toBe(
      'daylight',
    );
    await expect(
      page.getByRole('button', { name: 'Switch to the Midnight theme' }),
    ).toBeVisible();

    await openWithKeyboard(page);
    await page.keyboard.type('theme: mid');
    await page.keyboard.press('Enter');
    await expect(html).toHaveAttribute('data-theme', 'midnight');
    expect(await page.evaluate(() => localStorage.getItem('sp-theme'))).toBe(
      'midnight',
    );
  });

  test('the Speed commands store sp-speed exactly like the speed button', async ({
    page,
  }) => {
    await page.goto('/');
    for (const [query, stored] of [
      ['speed: 2', '2'],
      ['speed: 1', '1'],
      ['speed: inst', 'inf'],
    ] as const) {
      await openWithKeyboard(page);
      await page.keyboard.type(query);
      await page.keyboard.press('Enter');
      await expect
        .poll(() => page.evaluate(() => localStorage.getItem('sp-speed')))
        .toBe(stored);
    }
  });
});

test.describe('combobox keyboard operation', () => {
  test('arrow keys move the active option, wrap at both ends and keep focus in the input', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    expect(await activeLabel(page)).toBe('Go to About');

    await page.keyboard.press('ArrowDown');
    expect(await activeLabel(page)).toBe('Go to Projects');
    await page.keyboard.press('ArrowUp');
    expect(await activeLabel(page)).toBe('Go to About');
    await page.keyboard.press('ArrowUp');
    expect(await activeLabel(page)).toBe('Open LinkedIn');
    await page.keyboard.press('ArrowDown');
    expect(await activeLabel(page)).toBe('Go to About');

    expect(await focusedId(page)).toBe('palette-input');
    expect(
      await page.locator('#palette-listbox [aria-selected="true"]').count(),
    ).toBe(1);
  });

  test('the active option carries aria-selected and is scrolled into view', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.press('ArrowUp');
    const active = page.locator('#palette-listbox [aria-selected="true"]');
    await expect(active).toHaveText('Open LinkedIn');
    await expect(active).toBeInViewport();
    const id = await active.getAttribute('id');
    await expect(page.locator('#palette-input')).toHaveAttribute(
      'aria-activedescendant',
      id as string,
    );
  });

  test('Enter runs the active option and closes the dialog', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    await expect
      .poll(() => page.evaluate(() => location.hash))
      .toBe('#contact');
  });

  test('a click on an option runs it and closes the dialog', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page
      .getByRole('option', { name: 'Theme: Daylight', exact: true })
      .click();
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      'daylight',
    );
  });
});

test.describe('fuzzy search', () => {
  const FIRST: [string, string][] = [
    ['rel', 'Open project: relay'],
    ['proj', 'Go to Projects'],
    ['dayl', 'Theme: Daylight'],
  ];
  for (const [query, first] of FIRST) {
    test(`"${query}" ranks "${first}" first and makes it active`, async ({
      page,
    }) => {
      await page.goto('/');
      await openWithKeyboard(page);
      await page.keyboard.type(query);
      const labels = await optionLabels(page);
      expect(labels[0]).toBe(first);
      expect(await activeLabel(page)).toBe(first);
      expect(labels.length).toBeLessThan(PALETTE_LABELS_HOME.length);
    });
  }

  test('a query with no match shows the empty message and no options', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.type('xyz');
    expect(await optionLabels(page)).toEqual([]);
    await expect(page.locator('.sp-palette-empty')).toHaveText(
      'No commands match "xyz"',
    );
    await expect(page.locator('.sp-palette-empty')).toBeVisible();
    await expect(page.locator('#palette-listbox')).toBeHidden();
  });

  test('clearing the query restores the whole list in the original order', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    await page.keyboard.type('xyz');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    expect(await optionLabels(page)).toEqual(PALETTE_LABELS_HOME);
    await expect(page.locator('.sp-palette-empty')).toBeHidden();
  });

  test('a polite live region announces the result count after typing pauses', async ({
    page,
  }) => {
    await page.goto('/');
    await openWithKeyboard(page);
    const status = page.locator('#command-palette [role="status"]');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await page.keyboard.type('dayl');
    const count = (await optionLabels(page)).length;
    await expect(status).toHaveText(
      count === 1 ? '1 command' : `${count} commands`,
    );
  });
});
