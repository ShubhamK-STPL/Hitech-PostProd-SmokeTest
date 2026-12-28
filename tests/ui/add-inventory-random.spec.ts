import { test, expect } from '@playwright/test';
import { solveCaptcha } from '@utils/captcha.util';

// =====================================================
// CONFIGURATION
// =====================================================

const BASE_URL = 'https://webuat.hitechdairy.in';

const USERNAME = 'SuperAdmin';
const PASSWORD = 'DairyERP@2026$#';

const INVENTORY_URL =
  `${BASE_URL}/inventory-management/stock-management/add-inventory-transaction`;

const QUANTITY = 30;

// =====================================================
// RANDOM ARRAY HELPER
// =====================================================

function getRandomItems<T>(items: T[], count: number): T[] {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] =
      [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, count);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function setDropdownSearchValue(
  locator: import('@playwright/test').Locator,
  value: string
): Promise<void> {
  await locator.waitFor({ state: 'visible', timeout: 10000 });
  try {
    await locator.fill(value, { timeout: 3000 });
  } catch {
    await locator.evaluate((el, val) => {
      const input = el as HTMLInputElement;
      try { input.disabled = false; } catch {}
      try { input.readOnly = false; } catch {}
      input.focus();
      input.value = val;
      input.setAttribute('value', val);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    }, value);
  }
}


// =====================================================
// TEST
// =====================================================

test(
  'Login and add 10 random products',
  async ({ page }) => {

    // =================================================
    // 1. OPEN LOGIN
    // =================================================

    console.log('Opening login page...');

    await page.goto(`${BASE_URL}/login`, {
      waitUntil: 'domcontentloaded',
    });

    // =================================================
    // 2. LOGIN WITH RETRY LOGIC
    // =================================================

    const usernameInput = page.locator(
      'input[formcontrolname="username"]'
    );

    const passwordInput = page.locator(
      'input[formcontrolname="password"]'
    );

    const captchaInput = page.locator('#captcha1');
    const loginButton = page.getByRole('button', {
      name: 'Login',
      exact: true,
    });

    let loggedIn = false;

    for (let attempt = 1; attempt <= 3; attempt++) {
      console.log(`Login attempt ${attempt}/3`);

      await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
      await usernameInput.waitFor({ state: 'visible', timeout: 15000 });
      await usernameInput.fill(USERNAME);
      await passwordInput.fill(PASSWORD);

      if (await captchaInput.count() > 0) {
        console.log('CAPTCHA detected. Solving automatically...');
        await captchaInput.waitFor({ state: 'visible', timeout: 10000 });

        try {
          await solveCaptcha(page, '#captcha1', 'Captcha');
        } catch (captchaError: unknown) {
          const captchaErrorMessage = captchaError instanceof Error ? captchaError.message : String(captchaError);
          console.warn('Automatic CAPTCHA solve failed. Falling back to manual input.');
          console.warn(captchaErrorMessage);
          await page.pause();
        }
      }

      await loginButton.click();
      console.log('Login clicked.');

      try {
        await page.waitForURL('**/dashboard', { timeout: 15000 });
        loggedIn = true;
        break;
      } catch {
        console.warn('Login did not redirect to dashboard. Retrying...');
        if (attempt < 3) {
          await page.waitForTimeout(1500);
          continue;
        }
      }
    }

    if (!loggedIn) {
      throw new Error('Login failed after 3 attempts. The page kept refreshing or CAPTCHA was rejected.');
    }

    // Wait for navigation/application loading
    await page.waitForLoadState('domcontentloaded');

    // =================================================
    // 5. OPEN INVENTORY PAGE
    // =================================================

    console.log(
      'Opening Add Inventory Transaction page...'
    );

    await page.goto(INVENTORY_URL, {
      waitUntil: 'domcontentloaded',
    });

    // =================================================
    // 6. SELECT ORGANIZATION
    // =================================================

    console.log('Selecting organization...');

        // Open the organization dropdown
        await page.getByText('Select Organization Name', { exact: true }).click();

        const orgOverlay = page.locator('.cdk-overlay-pane').filter({
          has: page.locator(`input[placeholder="Search Organization Name"]`),
        }).first();

        const orgSearch = orgOverlay.locator('input[placeholder="Search Organization Name"]');
        await orgSearch.waitFor({ state: 'visible', timeout: 10000 });

        try {
          await orgSearch.fill('shambh', { timeout: 3000 });
        } catch {
          await orgSearch.evaluate((el, val) => {
            const input = el as HTMLInputElement;
            try { input.disabled = false; } catch {}
            try { input.readOnly = false; } catch {}
            input.focus();
            input.value = val;
            input.setAttribute('value', val);
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
          }, 'shambh');
        }

        const orgOption = orgOverlay.locator('mat-option[role="option"]').filter({ hasText: 'Shambhu Mahadev Dairy Products' }).first();
        await orgOption.waitFor({ state: 'visible', timeout: 10000 });
        await orgOption.click();

    // =================================================
    // 7. SELECT UNIT
    // =================================================

    console.log('Selecting unit...');

        // Open the unit dropdown
        await page.getByText('Select Unit Name', { exact: true }).click();

        const unitOverlay = page.locator('.cdk-overlay-pane').filter({
          has: page.locator(`input[placeholder="Search Unit Name"]`),
        }).first();

        const unitSearch = unitOverlay.locator('input[placeholder="Search Unit Name"]');
        await unitSearch.waitFor({ state: 'visible', timeout: 10000 });

        try {
          await unitSearch.fill('Shop 1', { timeout: 3000 });
        } catch {
          await unitSearch.evaluate((el, val) => {
            const input = el as HTMLInputElement;
            try { input.disabled = false; } catch {}
            try { input.readOnly = false; } catch {}
            input.focus();
            input.value = val;
            input.setAttribute('value', val);
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
          }, 'Shop 1');
        }

        const unitOption = unitOverlay.locator('mat-option[role="option"]').filter({ hasText: 'Shop 1 (Ashram Road) Unit (' }).first();
        await unitOption.waitFor({ state: 'visible', timeout: 10000 });
        await unitOption.click();

    // =================================================
    // 8. SELECT WAREHOUSE
    // =================================================

    console.log('Selecting warehouse...');

        // Open the warehouse dropdown
        await page.getByText('Select Warehouse', { exact: true }).click();

        const whOverlay = page.locator('.cdk-overlay-pane').filter({
          has: page.locator(`input[placeholder="Search Warehouse Name"]`),
        }).first();

        const whSearch = whOverlay.locator('input[placeholder="Search Warehouse Name"]');
        await whSearch.waitFor({ state: 'visible', timeout: 10000 });

        try {
          await whSearch.fill('Godown 1', { timeout: 3000 });
        } catch {
          await whSearch.evaluate((el, val) => {
            const input = el as HTMLInputElement;
            try { input.disabled = false; } catch {}
            try { input.readOnly = false; } catch {}
            input.focus();
            input.value = val;
            input.setAttribute('value', val);
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
          }, 'Godown 1');
        }

        const whOption = whOverlay.locator('mat-option[role="option"]').filter({ hasText: 'Godown 1' }).first();
        await whOption.waitFor({ state: 'visible', timeout: 10000 });
        await whOption.click();

    // =================================================
    // 9. SELECT PURCHASE
    // =================================================

    console.log('Selecting Purchase...');

    await page.getByRole('option', {
      name: 'Purchase',
      exact: true,
    }).click();

    // =================================================
    // 10. OPEN PRODUCT VARIANT DROPDOWN
    // =================================================

    console.log(
      'Opening Product Variant dropdown...'
    );

    const productDropdown = page.getByRole('combobox', { name: 'Product Variant' });
    await productDropdown.click();

    // Find overlay containing product options
    const productOverlay = page.locator('.cdk-overlay-pane').filter({
      has: page.locator('mat-option[role="option"]'),
    }).first();

    const productSearch = productOverlay.locator('input[placeholder*="Search"]');
    if (await productSearch.count() > 0) {
      await productSearch.waitFor({ state: 'visible', timeout: 10000 });
      try { await productSearch.fill('', { timeout: 3000 }); } catch { /* ignore */ }
    }

    // =================================================
    // 11. GET PRODUCT OPTIONS
    // =================================================

    const productOptions = productOverlay.locator('mat-option[role="option"]');

    await productOptions.first().waitFor({ state: 'visible', timeout: 10000 });

    const allProducts = await productOptions.allTextContents();

    const productNames = allProducts
      .map(product => product.trim())
      .filter(product => product.length > 0);

    console.log(
      `Total products found: ${productNames.length}`
    );

    expect(
      productNames.length
    ).toBeGreaterThanOrEqual(10);

    // =================================================
    // 12. SELECT 10 RANDOM PRODUCTS
    // =================================================

    const randomProducts =
      getRandomItems(productNames, 20);

    console.log(
      '\n========== RANDOM PRODUCTS =========='
    );

    randomProducts.forEach(
      (product, index) => {
        console.log(
          `${index + 1}. ${product}`
        );
      }
    );

    console.log(
      '======================================\n'
    );

    // =================================================
    // 13. ADD 10 PRODUCTS
    // =================================================

    const quantityInput =
      page.getByRole('textbox', {
        name: 'Quantity',
      });

    const addButton =
      page.getByRole('button', {
        name: 'Add',
        exact: true,
      });

    for (
      let i = 0;
      i < randomProducts.length;
      i++
    ) {

      const product =
        randomProducts[i];

      console.log(
        `Adding ${i + 1}/10: ${product}`
      );

      // -----------------------------------------------
      // Open dropdown (ensure no blocking overlay/backdrop)
      // -----------------------------------------------

      const backdrop = page.locator('.cdk-overlay-backdrop');
      if (await backdrop.count() > 0) {
        // close any open overlays that might intercept clicks
        await page.keyboard.press('Escape');
        await backdrop.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
      }

      await productDropdown.scrollIntoViewIfNeeded();
      // Use force click to bypass any transient interception issues after ensuring no backdrop
      await productDropdown.click({ force: true });
      // small pause to let the overlay render
      await page.waitForTimeout(200);

      // -----------------------------------------------
      // Search product
      // -----------------------------------------------

      const search =
        page.locator('.cdk-overlay-pane').filter({
          has: page.getByRole('textbox', { name: 'dropdown search' }),
        }).first().getByRole('textbox', { name: 'dropdown search' });

      await setDropdownSearchValue(search, product);

      // -----------------------------------------------
      // Select product
      // -----------------------------------------------

      const option = productOverlay.locator('mat-option[role="option"]').filter({ hasText: product }).first();

      await option.waitFor({
        state: 'visible',
        timeout: 10000,
      });

      await option.click();

      // -----------------------------------------------
      // Enter quantity
      // -----------------------------------------------

      await quantityInput.fill(
        QUANTITY.toString()
      );

      console.log(
        `Quantity: ${QUANTITY}`
      );

      // -----------------------------------------------
      // Add
      // -----------------------------------------------

      await addButton.click();

      // Give Angular a moment to update the table
      await page.waitForTimeout(500);
    }

    // =================================================
    // 14. SUBMIT
    // =================================================

    console.log(
      'All 10 products added. Submitting...'
    );

    const submitButton =
      page.getByRole('button', {
        name: 'Submit',
        exact: true,
      });

    await submitButton.click();

    console.log(
      'Inventory transaction submitted.'
    );
  }
);
