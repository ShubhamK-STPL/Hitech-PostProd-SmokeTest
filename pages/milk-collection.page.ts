/**
 * MILK COLLECTION PAGE
 * UI interactions for the core Milk Collection workflow.
 */
import { BasePage } from './base.page';
import { log }      from '@utils/logger.util';
import { expect, Locator } from '@playwright/test';

export class MilkCollectionPage extends BasePage {

  private get addCollectionBtn(): Locator { return this.page.getByRole('button', { name: 'Add Collection' }); }
  private get searchBtn(): Locator        { return this.page.getByRole('button', { name: 'search' }); }
  private get unitDropdown(): Locator     { return this.page.getByText('Select Unit Name'); }
  
  private get quantityField(): Locator    { return this.page.locator('#mat-input-8'); }
  private get fatField(): Locator         { return this.page.locator('#mat-input-9'); }
  private get snfField(): Locator         { return this.page.locator('#mat-input-11'); }

  async openCollectionForm(): Promise<void> {
    log.step('Clicking Add Collection');
    await this.addCollectionBtn.click();
    await this.page.waitForURL('**/procurement/milk-procurement/farmer-milk-collection', { timeout: 15000 });
  }

  async selectUnitAndSearch(unitName: string): Promise<void> {
    log.step(`Selecting unit: ${unitName}`);
    await this.unitDropdown.click();
    await this.page.waitForTimeout(500);
    await this.page.getByText(unitName).click();
    await this.page.waitForTimeout(500);
    await this.searchBtn.click();
    await this.page.waitForTimeout(1000);
  }

  async selectFarmerFromTable(farmerName: string, maxScrolls = 5): Promise<void> {
    log.step(`Searching table for farmer: ${farmerName}`);
    for (let attempt = 0; attempt < maxScrolls; attempt++) {
      const farmerRow = this.page.getByRole('row', { name: farmerName });
      const isVisible = await farmerRow.isVisible({ timeout: 2000 }).catch(() => false);

      if (isVisible) {
        log.info(`Farmer "${farmerName}" found!`);
        await farmerRow.getByRole('button').click();
        return;
      }

      const tableBody = this.page.locator('tbody, .mat-mdc-table, table');
      if (await tableBody.isVisible().catch(() => false)) {
        log.debug('Scrolling down to find more farmers');
        await tableBody.evaluate(el => el.scrollBy(0, 300));
        await this.page.waitForTimeout(500);
      }
    }
    throw new Error(`Farmer "${farmerName}" not found after ${maxScrolls} scroll attempts`);
  }

  async handleConfirmationPopup(text: string): Promise<void> {
    try {
      await this.page.getByText(text).waitFor({ timeout: 3000 });
      await this.page.getByRole('button', { name: 'Yes' }).click();
    } catch {
      log.debug(`Popup not shown: ${text}`);
    }
  }

  async fillCollectionMetrics(quantity: number, fat: string, snf: string): Promise<void> {
    log.step(`Filling variables: Qty=${quantity}, FAT=${fat}, SNF=${snf}`);
    
    await expect(this.quantityField).toBeVisible({ timeout: 5000 });
    await this.quantityField.clear();
    await this.page.waitForTimeout(200);
    await this.quantityField.fill(quantity.toString());
    await this.page.waitForTimeout(500);
    await this.quantityField.press('Tab');
    await this.page.waitForTimeout(500);

    await expect(this.fatField).toBeVisible({ timeout: 5000 });
    await this.fatField.clear();
    await this.page.waitForTimeout(200);
    await this.fatField.fill(fat.replace('.0', ''));
    await this.page.waitForTimeout(500);
    await this.fatField.press('Tab');
    // await this.fatField.press('Tab');
    await this.page.waitForTimeout(500);

    await expect(this.snfField).toBeVisible({ timeout: 5000 });
    await this.snfField.clear();
    await this.snfField.click();
    await this.page.waitForTimeout(200);
    await this.snfField.fill(snf.replace('.0', ''));
    await this.page.waitForTimeout(1000);
  }

  async isMetricInvalid(): Promise<false> {
    const errorElement = this.page.locator('[role="alert"], .error, .mat-error');
    const hasError = await errorElement.isVisible({ timeout: 2000 }).catch(() => false);
    
    const invalidFatLocator1 = this.page.locator('text=Messagelist.invalid_fat');
    const invalidFatLocator2 = this.page.getByText(/invalid fat/i);
    const hasInvalidFat = await invalidFatLocator1.isVisible({ timeout: 1000 }).catch(() => false) ||
                          await invalidFatLocator2.isVisible({ timeout: 1000 }).catch(() => false);
    
    return hasError || hasInvalidFat;
  }

  async verifyRatesCalculated(): Promise<void> {
    log.step('Verifying rate calculation headers displayed');
    const rateValue = this.page.getByRole('heading').filter({ hasText: /\\d+\\.\\d{2}/ });
    await this.page.waitForTimeout(1000);
    await expect(rateValue.first()).toBeVisible({ timeout: 5000 });
    await expect(rateValue.nth(1)).toBeVisible({ timeout: 5000 });
  }

  async submitCollection(): Promise<void> {
    log.step('Submitting collection (pressing Enter on SNF)');
    await this.snfField.press('Enter');
    await this.page.waitForTimeout(1500);
  }
}
