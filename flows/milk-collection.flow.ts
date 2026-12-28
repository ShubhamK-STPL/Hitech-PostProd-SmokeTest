/**
 * MILK COLLECTION FLOW
 * Orchestrates the complete milk collection business workflow.
 * Composes Page interactions via Dashboard and MilkCollectionPage.
 */
import type { Page }           from '@playwright/test';
import { DashboardPage }       from '@pages/dashboard.page';
import { MilkCollectionPage }  from '@pages/milk-collection.page';
import { retryOperation }      from '@utils/retry.util';
import { log }                 from '@utils/logger.util';
import { expect }              from '@playwright/test';

export class MilkCollectionFlow {
  private dashboard: DashboardPage;
  private collectionPage: MilkCollectionPage;

  constructor(private page: Page) {
    this.dashboard = new DashboardPage(page);
    this.collectionPage = new MilkCollectionPage(page);
  }

  async verifyDashboard() {
    await retryOperation(
      async () => this.dashboard.verifyDashboardLoaded(),
      3,
      'Verify dashboard'
    );
  }

  async startCollection() {
    await retryOperation(
      async () => this.dashboard.navigateToMilkCollection(),
      3,
      'Navigate to Farmer Milk Collection'
    );

    await retryOperation(
      async () => this.collectionPage.openCollectionForm(),
      3,
      'Open collection form'
    );
  }

  async selectTargetFarmer(unitName: string, farmerName: string) {
    await retryOperation(
      async () => this.collectionPage.selectUnitAndSearch(unitName),
      3,
      'Fill collection form (Unit search)'
    );

    let customerDetailsResponseBody: Record<string, unknown> | null = null;

    await retryOperation(
      async () => {
        const customerDetailsResponsePromise = this.page.waitForResponse(
          response =>
            response.url().includes('/MilkCollection/GetCustomerFatBasedDetailsByCustomerAccNobyGroupId') &&
            response.request().method() === 'GET',
          { timeout: 10000 }
        );

        await this.collectionPage.selectFarmerFromTable(farmerName, 5);
        await this.collectionPage.handleConfirmationPopup('Do You Want To Make Another');

        const customerDetailsResponse = await customerDetailsResponsePromise;
        expect(customerDetailsResponse.status()).toBe(200);

        customerDetailsResponseBody = await customerDetailsResponse.json() as Record<string, unknown>;
        
        expect(customerDetailsResponseBody.statusCode).toBe('200');
        expect(customerDetailsResponseBody.statusMessage).toBe('Customer Account records are fetched successfully.');
      },
      3,
      'Select farmer and validate customer details'
    );

    return customerDetailsResponseBody;
  }

  async submitMetricsAndVerify(fatValues: string[], snf: string): Promise<Record<string, unknown> | null> {
    let lastResponse: Record<string, unknown> | null = null;

    await retryOperation(
      async () => {
        for (let fatIndex = 0; fatIndex < fatValues.length; fatIndex++) {
          const currentFat = fatValues[fatIndex];
          try {
            log.info(`[Flow] Attempting Collection with FAT: ${currentFat}`);
            
            const randomQuantity = Math.floor(Math.random() * (200 - 20 + 1)) + 20;

            await this.collectionPage.fillCollectionMetrics(randomQuantity, currentFat, snf);

            const isInvalid = await this.collectionPage.isMetricInvalid();
            if (isInvalid) {
              log.warn(`Values not accepted (Error/Invalid FAT) for ${currentFat}, trying next...`);
              if (fatIndex === fatValues.length - 1) throw new Error(`All FAT values failed validation`);
              continue;
            }

            await this.collectionPage.verifyRatesCalculated();

            const milkCollectionResponsePromise = this.page.waitForResponse(
              response =>
                response.url().includes('/MilkCollection/AddMilkCollection_V3') &&
                response.request().method() === 'POST',
              { timeout: 15000 }
            );

            await this.collectionPage.submitCollection();
            await this.collectionPage.handleConfirmationPopup('Do You Want To Collect Milk?');

            const milkCollectionResponse = await milkCollectionResponsePromise;
            expect(milkCollectionResponse.status()).toBe(200);
            
            const responseBody = await milkCollectionResponse.json();
            expect(responseBody.statusCode).toBe('200');
            expect(responseBody.statusMessage).toBe('MilkCollection entry added');

            lastResponse = responseBody;
            return;
          } catch (error: any) {
            log.warn(`[Flow] Attempt failed for FAT ${currentFat}: ${error.message}`);
            if (fatIndex === fatValues.length - 1) throw error;
          }
        }
      },
      3,
      'Complete Milk Collection (Entry + Submit)'
    );

    return lastResponse;
  }
}
