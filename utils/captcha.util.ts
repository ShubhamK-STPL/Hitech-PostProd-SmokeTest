/**
 * CAPTCHA UTILITY
 * Handles reading and solving captchas using Tesseract OCR.
 */
import Tesseract from 'tesseract.js';
import type { Page } from '@playwright/test';
import { log } from '@utils/logger.util';

export async function solveCaptcha(page: Page, captchaLocatorId: string = '#captcha1', inputLocatorName: string = 'Captcha'): Promise<string> {
  log.step('Solving CAPTCHA via OCR');
  const captchaCanvas = page.locator(captchaLocatorId);
  const captchaPath = 'captcha.png';
  
  // Capture CAPTCHA image from canvas
  await captchaCanvas.screenshot({ path: captchaPath });

  // Use Tesseract to recognize text
  const result = await Tesseract.recognize(captchaPath, 'eng');

  // Extract and clean CAPTCHA text
  const captchaText = result.data.text
    .replace(/[^a-zA-Z0-9]/g, '')
    .trim();

  // Trim first character if text length > 1 based on existing logic
  const trimmedCaptcha = captchaText.length > 1 ? captchaText.slice(1) : captchaText;

  log.debug(`OCR Captcha: ${captchaText}, Trimmed Captcha: ${trimmedCaptcha}`);

  // Fill the CAPTCHA textbox
  await page.getByRole('textbox', { name: inputLocatorName }).fill(trimmedCaptcha);
  
  return trimmedCaptcha;
}
