/**
 * MILK COLLECTION — UI TESTS
 * Migrated to use the 8-layer architecture structure
 */
import { test, expect } from '@core/fixtures';
import { ReportManager } from '@utils/report-generator.util';
import { MilkCollectionDbService } from '@services/db/milk-collection.db';

test.describe('Milk Collection Flow @regression', () => {

  test('HitechDairy – Login + Farmer Milk Collection Flow @smoke', async ({ page, authFlow, milkCollectionFlow, testData, envConfig }) => {
    test.setTimeout(180000); // 3 minutes timeout for complete E2E flow
    
    const report = new ReportManager('HitechDairy – Farmer Milk Collection Flow', 'Chromium');
    const startTimeMs = Date.now();

    try {
      // ==========================================
      // STEP 1: LOGIN WITH CAPTCHA RETRY LOGIC
      // ==========================================
      const isLoggedIn = await authFlow.login(envConfig.TEST_USER_EMAIL, envConfig.TEST_USER_PASS);
      expect(isLoggedIn).toBeTruthy();
      report.addStep('Login with CAPTCHA', 'PASS');

      // ==========================================
      // STEP 2 & 3: VERIFY DASHBOARD & NAVIGATE
      // ==========================================
      await milkCollectionFlow.verifyDashboard();
      await milkCollectionFlow.startCollection();
      report.addStep('Navigate to Farmer Milk Collection', 'PASS');

      // ==========================================
      // STEP 4 - 7: SELECT FARMER & VALIDATE DETAILS
      // ==========================================
      const { farmerName, unitName, fatValues, snf } = testData.milkCollection;
      await milkCollectionFlow.selectTargetFarmer(unitName, farmerName);
      report.addStep('Select farmer and validate details', 'PASS');

      // ==========================================
      // STEP 8 - 10: SUBMIT METRICS AND VERIFY API
      // ==========================================
      const lastResponse = await milkCollectionFlow.submitMetricsAndVerify(fatValues, snf) as Record<string, unknown> | null;
      
      report.setLastResponse(lastResponse);
      report.addStep('Submit milk collection', 'PASS');

      // ==========================================
      // STEP 11: CROSS-LAYER DB VALIDATION
      // ==========================================
      if (lastResponse && typeof lastResponse.responseData === 'object' && lastResponse.responseData) {
        const dbService = new MilkCollectionDbService();
        await dbService.validateCollectionExists(lastResponse.responseData);
        report.addStep('Validate collection in DB', 'PASS');
      }

      // Mark test as passed
      report.markAsPassed();
      console.log('\n🎉 TEST COMPLETED SUCCESSFULLY 🎉\n');

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('\n🚨 TEST FAILED 🚨\n', errorMessage);
      
      // Capture screenshot on failure for the custom HTML report
      try {
        const screenshotName = `screenshot-${Date.now()}.png`;
        const screenshotPath = `test-reports/${screenshotName}`;
        await page.screenshot({ path: screenshotPath, fullPage: true });
        report.attachScreenshot(`./${screenshotName}`);
        console.log(`📸 Screenshot captured: ${screenshotPath}`);
      } catch (screenshotError: unknown) {
        const screenshotErrorMessage = screenshotError instanceof Error ? screenshotError.message : String(screenshotError);
        console.error('Failed to capture screenshot:', screenshotErrorMessage);
      }

      report.addError(error);
    } finally {
      const durationMs = Date.now() - startTimeMs;
      report.setDuration(`${Math.floor(durationMs / 1000)}s`);
      
      // Save HTML report using the OOP ReportManager
      report.saveHTMLReport('.');
    }
  });

});
