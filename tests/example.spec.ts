import { test, expect, request } from '@playwright/test';

test.describe ('decribe block', ()=>{
let baseURL = 'https://spartan-app-new-nonsecure.onrender.com'

test('has title', async ({ page }) => {
  await request.get('/api/v2/spartans');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Playwright/);
});

test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  // Click the get started link.
  await page.getByRole('link', { name: 'Get started' }).click();

  // Expects page to have a heading with the name of Installation.
  await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
});

});
