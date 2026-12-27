import { expect, test, type Page } from '@playwright/test';

const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}]/u;

async function enterDemo(page: Page) {
  await page.goto('/demo');
  await page.getByRole('button', { name: 'Enter demo mode' }).click();
  await expect(page).toHaveURL(/\/challenges$/);
}

async function openTodaysChallenge(page: Page) {
  await page.goto('/challenges');
  await page.getByRole('link', { name: "Go to today's challenge" }).first().click();
  await expect(page).toHaveURL(/\/challenges\/\d$/);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('home: identity, single set of auth choices, today shortcut and journey', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Six challenges');
  await expect(page.getByRole('link', { name: 'Join the challenge' })).toBeVisible();
  // The header must not repeat Sign in / Join on the home page.
  await expect(page.locator('.site-header').getByRole('link', { name: /sign in|join/i })).toHaveCount(0);
  const today = page.getByRole('link', { name: "Go to today's challenge" });
  await expect(today).toBeVisible();
  await today.click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.detail-hero--open')).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('list', { name: 'The six challenges' }).getByRole('listitem')).toHaveCount(6);
});

test('challenge list: filters and status styling with text labels', async ({ page }) => {
  await page.goto('/challenges');
  await expect(page.locator('article.ccard')).toHaveCount(6);
  await page.getByRole('button', { name: /^Open/ }).click();
  await expect(page.locator('article.ccard')).toHaveCount(1);
  await expect(page.locator('article.ccard--open .badge')).toContainText('Open');
  await page.getByRole('button', { name: /^Past/ }).click();
  const past = page.locator('article.ccard--past');
  await expect(past.first()).toBeVisible();
  // White text on charcoal.
  const colours = await past.first().evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
  expect(colours).toEqual(['rgb(255, 255, 255)', 'rgb(30, 35, 41)']);
  await page.getByRole('button', { name: /^Upcoming/ }).click();
  await expect(page.locator('article.ccard--upcoming .badge').first()).toContainText('Upcoming');
});

test('protected page sends you to sign in and back after joining', async ({ page }) => {
  await page.goto('/me/submissions');
  await expect(page).toHaveURL(/sign-in\?next=%2Fme%2Fsubmissions/);
  await expect(page.getByText('After signing in you will go to My entries.')).toBeVisible();
  await page.getByRole('link', { name: 'Join the challenge' }).click();
  await page.getByLabel('Full name').fill('Test Student');
  await page.getByLabel('Email address').fill('test.student@example.com');
  await page.getByLabel('Create a password').fill('short');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Password must be at least 8 characters.').first()).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue('Test Student');
  await page.getByRole('button', { name: /Show password/ }).click();
  await expect(page.getByLabel('Create a password')).toHaveAttribute('type', 'text');
  await page.getByLabel('Create a password').fill('longenough1');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/me\/submissions$/);
  await expect(page.getByRole('heading', { name: 'No entries yet' })).toBeVisible();
});

test('submission: validation keeps input, success confirmation, entries updated, no duplicates', async ({ page }) => {
  await enterDemo(page);
  await expect(page.getByText('1 of 6 submitted').first()).toBeVisible();
  await openTodaysChallenge(page);
  await page.getByRole('link', { name: 'Submit your entry' }).click();

  await page.getByLabel('Project title').fill('Hall Board');
  await page.getByLabel('GitHub repository link').fill('https://github.com.evil.io/me/board');
  await page.getByRole('button', { name: 'Submit entry' }).click();
  await expect(page.locator('.error-summary')).toBeFocused();
  await expect(page.locator('.error-summary')).toContainText(/problems to fix/);
  await expect(page.getByText('"github.com.evil.io" is not github.com').first()).toBeVisible();
  await expect(page.getByLabel('Project title')).toHaveValue('Hall Board');

  await page.getByLabel('GitHub repository link').fill('https://github.com/demo/hall-board');
  await page.getByLabel('Project summary').fill('A hall notice board for second-hand items with filters and safety tips.');
  await page.getByLabel(/my own work/).check();
  const submit = page.getByRole('button', { name: 'Submit entry' });
  await submit.dblclick();
  await expect(page.getByRole('heading', { name: 'Your entry is submitted' })).toBeVisible();
  await expect(page.getByText('2 of 6 submitted')).toBeVisible();
  await page.getByRole('link', { name: 'View my entries' }).click();
  await expect(page.locator('.entry-row--submitted')).toHaveCount(2);
  await expect(page.locator('.entry-row--missed')).toHaveCount(1);
  await expect(page.locator('.entry-row--missed')).toContainText('Missed');
});

test('a failed save is reported honestly and keeps the input', async ({ page }) => {
  await enterDemo(page);
  await page.goto('/demo');
  await page.getByLabel(/Simulate a failed save/).check();
  await openTodaysChallenge(page);
  await page.getByRole('link', { name: 'Submit your entry' }).click();
  await page.getByLabel('Project title').fill('Fails');
  await page.getByLabel('GitHub repository link').fill('https://github.com/demo/fails');
  await page.getByLabel('Project summary').fill('This save should fail because the demo setting is on.');
  await page.getByLabel(/my own work/).check();
  await page.getByRole('button', { name: 'Submit entry' }).click();
  await expect(page.getByText('Your entry was not saved')).toBeVisible();
  await expect(page.getByLabel('Project title')).toHaveValue('Fails');
  await expect(page.getByRole('heading', { name: 'Your entry is submitted' })).toHaveCount(0);
});

test('profile: https and domain checks with inline errors', async ({ page }) => {
  await enterDemo(page);
  await page.goto('/profile');
  const gh = page.getByLabel('GitHub profile link');
  await gh.fill('http://github.com/ama');
  await gh.blur();
  await expect(page.getByText(/secure link that starts with https/)).toBeVisible();
  await gh.fill('https://gіthub.com/ama');
  await gh.blur();
  await expect(page.getByText(/look-alike characters/)).toBeVisible();
  const li = page.getByLabel('LinkedIn profile link');
  await li.fill('https://www.linkedin.com.example.org/in/ama');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText(/is not linkedin\.com/).first()).toBeVisible();
  await expect(li).toHaveValue('https://www.linkedin.com.example.org/in/ama');
  await gh.fill('https://github.com/ama-dev');
  await li.fill('https://www.linkedin.com/in/ama-dev');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved.')).toBeVisible();
});

test('countdown expiry closes the challenge and disables submission', async ({ page }) => {
  await enterDemo(page);
  await page.goto('/demo');
  await page.getByRole('button', { name: '15 seconds before deadline' }).click();
  await openTodaysChallenge(page);
  const url = page.url();
  await page.getByRole('link', { name: 'Submit your entry' }).click();
  await page.getByLabel('Project title').fill('Last minute');
  await expect(page.getByRole('heading', { name: 'Submissions have closed' }).or(page.getByText('Submissions have closed'))).toBeVisible({ timeout: 25_000 });
  await expect(page.getByRole('button', { name: 'Submit entry' })).toBeDisabled();
  await expect(page.getByLabel('Project title')).toHaveValue('Last minute');
  await page.goto(url);
  await expect(page.locator('.detail-hero--past')).toBeVisible();
  await expect(page.getByText('Submissions closed', { exact: true })).toBeVisible();
});

test('no open challenge state and demo reset', async ({ page }) => {
  await enterDemo(page);
  await page.goto('/demo');
  await page.getByRole('button', { name: 'After the final challenge' }).click();
  await page.goto('/challenges');
  await expect(page.getByRole('heading', { name: 'No challenge is open right now' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'See final rankings' })).toBeVisible();
  await expect(page.locator('.demo-banner')).toContainText('Demo clock');
  await page.goto('/demo');
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.getByRole('button', { name: 'Yes, reset everything' }).click();
  await page.goto('/challenges');
  await expect(page.getByRole('link', { name: "Go to today's challenge" })).toBeVisible();
  await expect(page.locator('.demo-banner')).not.toContainText('Demo clock');
});

test('pause control toggles motion only', async ({ page }) => {
  const btn = page.getByRole('button', { name: /Pause motion|Resume motion/ });
  const before = await btn.getAttribute('aria-pressed');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true');
  const box = await btn.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
});

test('keyboard: skip link first, then focus moves to new page heading', async ({ page }) => {
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.goto('/challenges');
  await page.getByRole('link', { name: 'Rankings' }).first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Rankings' })).toBeFocused();
});

test('no emoji characters in visible text on any page', async ({ page }) => {
  await enterDemo(page);
  for (const path of ['/', '/challenges', '/challenges/1', '/challenges/3', '/challenges/5', '/me/submissions', '/profile', '/rankings', '/community', '/demo', '/sign-in', '/join']) {
    await page.goto(path);
    const text = await page.locator('body').innerText();
    expect(EMOJI.test(text), `emoji found on ${path}`).toBe(false);
  }
});

test.describe('mobile layout', () => {
  test('bottom nav, pause control and touch targets do not overlap', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile');
    await enterDemo(page);
    const nav = page.locator('.mobile-nav');
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('link')).toHaveCount(4);
    const pause = (await page.locator('.pause-control').boundingBox())!;
    // The pause segment sits at the bottom-right, beside (never on top of) the four nav links.
    const vp = page.viewportSize()!;
    expect(Math.round(pause.x + pause.width)).toBe(vp.width);
    for (const link of await nav.getByRole('link').all()) {
      const b = (await link.boundingBox())!;
      expect(b.x + b.width).toBeLessThanOrEqual(pause.x + 0.5);
    }
    // Scrolled to the bottom, the end of the page sits above the fixed bar.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const footerLinks = await page.locator('.footer-links').boundingBox();
    expect(footerLinks!.y + footerLinks!.height).toBeLessThanOrEqual(pause.y);
    // Every visible button and link in main is at least 44px tall.
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main a.btn, main button, .mobile-nav a, .pause-control')]
        .filter((el) => el.offsetParent !== null && el.getBoundingClientRect().height < 44)
        .map((el) => el.textContent),
    );
    expect(small).toEqual([]);
  });
});

test('desktop: floating pause control never covers page content', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await enterDemo(page);
  for (const w of [1024, 1280, 1366, 1920]) {
    await page.setViewportSize({ width: w, height: 900 });
    const pause = (await page.locator('.pause-control').boundingBox())!;
    const rightmost = await page.evaluate(() =>
      Math.max(...[...document.querySelectorAll('main .container > *, .site-footer .container > *')].map((el) => el.getBoundingClientRect().right)),
    );
    expect(rightmost, `content overlaps pause control at ${w}px`).toBeLessThanOrEqual(pause.x);
  }
});

test('screenshots for review', async ({ page }, info) => {
  const dir = `test-results/screens/${info.project.name}`;
  await page.screenshot({ path: `${dir}/01-home-guest.png`, fullPage: true });
  await enterDemo(page);
  await page.screenshot({ path: `${dir}/02-challenges.png`, fullPage: true });
  await page.goto('/');
  await page.screenshot({ path: `${dir}/03-home-signed-in.png`, fullPage: true });
  await page.getByRole('link', { name: "Go to today's challenge" }).first().click();
  await page.screenshot({ path: `${dir}/04-detail-open.png`, fullPage: true });
  await page.goto('/challenges/1');
  await page.screenshot({ path: `${dir}/05-detail-past.png`, fullPage: true });
  await page.goto('/me/submissions');
  await page.screenshot({ path: `${dir}/06-entries.png`, fullPage: true });
  await page.goto('/rankings');
  await page.screenshot({ path: `${dir}/07-rankings.png`, fullPage: true });
  await page.goto('/sign-in');
  await page.goto('/profile');
  await page.screenshot({ path: `${dir}/08-profile.png`, fullPage: true });
});
