/**
 * AUTH FLOW
 * Handles login / logout / session management workflows.
 */
import type { Page }    from '@playwright/test';
import { LoginPage }    from '@pages/login.page';
import { log }          from '@utils/logger.util';
import { retryOperation } from '@utils/retry.util';

export class AuthFlow {
  private loginPage: LoginPage;

  constructor(private page: Page) {
    this.loginPage = new LoginPage(page);
  }

  async login(username: string, password: string): Promise<boolean> {
    log.info('Starting Login Flow');
    
    // Navigate initially
    await retryOperation(
      async () => await this.loginPage.navigate(),
      3,
      'Navigate to login page'
    );

    let loggedIn = false;

    for (let loginAttempt = 1; loginAttempt <= 3; loginAttempt++) {
      try {
        log.info(`[Auth] LOGIN ATTEMPT: ${loginAttempt}/3`);
        
        await retryOperation(
          async () => this.loginPage.enterCredentials(username, password),
          2,
          'Enter credentials'
        );

        for (let captchaAttempt = 1; captchaAttempt <= 3; captchaAttempt++) {
          try {
            log.info(`[Auth] Captcha Attempt: ${captchaAttempt}/3`);
            
            await retryOperation(
              async () => this.loginPage.solveCaptcha(),
              2,
              'Solve CAPTCHA'
            );

            await this.loginPage.submitLogin();
            
            await this.page.waitForURL('**/dashboard', { timeout: 5000 });
            loggedIn = true;
            log.info('Login successful');
            return true;
          } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            log.warn(`Captcha attempt ${captchaAttempt} failed: ${errorMessage}`);
            if (captchaAttempt < 3) {
              await this.page.reload();
              await this.loginPage.enterCredentials(username, password);
            }
          }
        }
        if (loggedIn) break;
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        log.warn(`Login attempt ${loginAttempt} failed: ${errorMessage}`);
        if (loginAttempt < 3) await this.page.reload();
      }
    }

    return loggedIn;
  }
}