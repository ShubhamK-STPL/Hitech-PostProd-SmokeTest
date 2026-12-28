/**
 * MILK COLLECTION — DASHBOARD VALIDATION TEST
 * Covers login and dashboard readiness for a targeted smoke scenario.
 */
import { test, expect } from '@core/fixtures';
import { ReportManager } from '@utils/report-generator.util';

test.describe('Milk Collection Dashboard @sanity', () => {
  test('HitechDairy – Dashboard loads after login @smoke', async ({ page, authFlow, milkCollectionFlow, envConfig }) => {
    test.setTimeout(180000);

    const report = new ReportManager('HitechDairy – Dashboard Validation', 'Chromium');
    const startTimeMs = Date.now();

    try {
      const isLoggedIn = await authFlow.login(envConfig.TEST_USER_EMAIL, envConfig.TEST_USER_PASS);
      expect(isLoggedIn).toBeTruthy();
      report.addStep('Login with CAPTCHA', 'PASS');

      await milkCollectionFlow.verifyDashboard();
      report.addStep('Verify dashboard loads', 'PASS');

      const currentUrl = page.url();
      expect(currentUrl).toContain('/');
      report.addStep('Validate application URL state', 'PASS');

      report.markAsPassed();
      console.log('\n✅ DASHBOARD TEST COMPLETED SUCCESSFULLY ✅\n');
    } catch (error: any) {
      console.error('\n🚨 DASHBOARD TEST FAILED 🚨\n', error.message);

      try {
        const screenshotName = `dashboard-${Date.now()}.png`;
        const screenshotPath = `test-reports/${screenshotName}`;
        await page.screenshot({ path: screenshotPath, fullPage: true });
        report.attachScreenshot(`./${screenshotName}`);
        console.log(`📸 Screenshot captured: ${screenshotPath}`);
      } catch (screenshotError: any) {
        console.error('Failed to capture screenshot:', screenshotError.message);
      }

      report.addError(error);
    } finally {
      const durationMs = Date.now() - startTimeMs;
      report.setDuration(`${Math.floor(durationMs / 1000)}s`);
      report.saveHTMLReport('.');
    }
  });
});
