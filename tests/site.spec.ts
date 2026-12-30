import { expect, test } from '@playwright/test';

const domain = 'https://xn--g1afb8a6c.xn--p1ai';
const title = 'Авторские экскурсии по Златоусту и Южному Уралу';
const description = 'Вадим Райников - лучший гид в Вашем путешествии';
const oldAnchors = ['rec1324082831', 'rec1324173321', 'rec1324280591'];
const expectedDigits = ['7', '951', '125', '98', '97'].join('');

test('главная сохраняет SEO, старые якоря и файловый URL', async ({ page, request }) => {
  for (const path of ['/', '/page79241766.html']) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${domain}/`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${domain}/images/og-home.jpg`);
    await expect(page.locator('h1')).toHaveCount(1);

    for (const anchor of oldAnchors) {
      await expect(page.locator(`#${anchor}`)).toHaveCount(1);
    }

    const html = await response!.text();
    expect(html).not.toContain(expectedDigits);
    expect(html).not.toMatch(/href=["']tel:|https?:\/\/wa\.me\//i);
  }
  expect((await request.get('/page93188206.html')).status()).toBe(404);
});

test('каталог и Markdown-страница доступны и индексируются по каноническому адресу', async ({ page, request }) => {
  await page.goto('/excursions/');
  await expect(page.getByRole('heading', { name: 'Экскурсии', exact: true })).toBeVisible();
  await page.getByRole('link', { name: /^Златоуст/ }).click();
  await expect(page).toHaveURL(/\/excursions\/zlatoust\/$/);
  await expect(page.getByRole('heading', { name: 'Златоуст', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'О прогулке' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${domain}/excursions/zlatoust/`);
  await expect(page.getByRole('img', { name: /Златоуст на фоне гор/ })).toBeVisible();

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  for (const path of ['/', '/excursions/', '/excursions/zlatoust/']) {
    expect(xml).toContain(`<loc>${domain}${path}</loc>`);
  }
  expect(xml).not.toMatch(/page79241766|page93188206/);
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${domain}/sitemap.xml`);
});

test('мобильное меню закрывается и ведёт к существующему якорю', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/page79241766.html');
  const toggle = page.getByRole('button', { name: 'Навигационное меню' });
  const menu = page.getByRole('dialog', { name: 'Навигационное меню' });
  await toggle.click();
  await expect(menu).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await menu.getByRole('link', { name: 'Контакты' }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/page79241766\.html#rec1324280591$/);
  await expect(page.locator('#rec1324280591')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await expect.poll(() => page.locator('.hero__picture img').evaluate((img: HTMLImageElement) => img.currentSrc)).toContain('/images/hero-mobile.webp');
});

test('галерея переключается с клавиатуры и открывает увеличенное фото', async ({ page }) => {
  await page.goto('/');
  const gallery = page.getByRole('group', { name: 'Фотографии Южного Урала' });
  await expect(gallery.getByRole('button', { name: 'Автопрокрутка' })).toBeVisible();
  const next = gallery.getByRole('button', { name: 'Следующий слайд' });
  await next.click();
  await expect(gallery.getByRole('button', { name: 'Слайд 2: Зимний Таганай' })).toHaveAttribute('aria-current', 'true');
  await next.press('ArrowRight');
  const photo = gallery.getByRole('link', { name: 'Увеличить фото: Озеро Тургояк' });
  await photo.click();
  const lightbox = gallery.getByRole('dialog', { name: 'Просмотр фотографии' });
  await expect(lightbox).toBeVisible();
  await expect(lightbox.getByRole('img')).toHaveAttribute('src', /\/images\/turgoyak\.jpg$/);
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();
  await expect(photo).toBeFocused();
});

test('контакты раскрываются по действию, сайт не отправляет данные и загружает только локальные ресурсы', async ({ page, context }) => {
  const requests: Array<{ url: string; method: string }> = [];
  const errors: string[] = [];
  page.on('request', (request) => requests.push({ url: request.url(), method: request.method() }));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.open = (url) => {
      document.documentElement.dataset.openedContact = String(url);
      return null;
    };
  });
  const response = await page.goto('/');
  expect(response?.headers()['set-cookie']).toBeUndefined();
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /connect-src 'none'/);

  for (const path of ['/excursions/', '/excursions/zlatoust/', '/']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('form, iframe')).toHaveCount(0);
  }

  const contacts = page.locator('#rec1324280591');
  await expect(contacts.locator('a[href^="tel:"]')).toHaveCount(0);
  await contacts.getByRole('button', { name: 'Показать телефон' }).click();
  const phone = contacts.getByRole('link', { name: /\+7 \(951\) 125-98-97/ });
  await expect(phone).toHaveAttribute('href', `tel:+${expectedDigits}`);
  await expect(phone).toBeFocused();

  await expect(contacts.getByRole('link', { name: 'MAX' })).toHaveAttribute(
    'href',
    'https://max.ru/u/f9LHodD0cOKf1khSxpck6hiCBrX45cMWXGt98Iko2AMwX9l1epjGHIC22ho',
  );
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect(await page.evaluate(() => document.fonts.check('300 18px Montserrat', 'Златоуст'))).toBe(true);
  expect(requests.some(({ url }) => url.endsWith('/fonts/montserrat-cyrillic.woff2'))).toBe(true);
  expect(requests.every(({ url, method }) => new URL(url).origin === 'http://127.0.0.1:4322' && method === 'GET')).toBe(true);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(errors).toEqual([]);
});

test('без JavaScript доступны ссылки и фотографии', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Разделы сайта' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Увеличить фото: Хребет Уреньга' })).toHaveAttribute('href', '/images/urenga.jpg');
    await expect(page.locator('#rec1324280591').getByRole('link', { name: 'MAX' })).toBeVisible();
    await expect(page.locator('#rec1324280591').getByRole('link', { name: 'Email' })).toBeVisible();
  } finally {
    await context.close();
  }
});
