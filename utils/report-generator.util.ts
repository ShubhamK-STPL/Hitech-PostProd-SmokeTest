/**
 * HTML REPORT GENERATOR UTILITY (OOP)
 * Generates custom structured HTML reports based on TestData execution.
 */
import * as fs from 'fs';
import * as path from 'path';

export interface TestStep {
  name: string;
  status: 'PASS' | 'FAIL';
}

export interface TestData {
  testName: string;
  status: 'PASS' | 'FAIL' | 'PENDING';
  errors: string[];
  steps: TestStep[];
  lastResponse: Record<string, unknown> | null;
  browser: string;
  startTime: Date;
  duration?: string;
  screenshotPath?: string;
  videoPath?: string;
}

export class ReportManager {
  private testData: TestData;

  constructor(testName: string, browser: string = 'Chromium') {
    this.testData = {
      testName,
      status: 'PENDING',
      errors: [],
      steps: [],
      lastResponse: null,
      browser,
      startTime: new Date()
    };
  }

  public addStep(name: string, status: 'PASS' | 'FAIL') {
    this.testData.steps.push({ name, status });
  }

  public addError(error: any) {
    this.testData.errors.push(`${error.message || error}\n\nStack: ${error.stack || ''}`);
    this.testData.status = 'FAIL';
  }

  public setLastResponse(response: any) {
    this.testData.lastResponse = response;
  }

  public markAsPassed() {
    this.testData.status = 'PASS';
  }

  public setDuration(duration: string) {
    this.testData.duration = duration;
  }
  
  public attachScreenshot(relativePath: string) {
    this.testData.screenshotPath = relativePath;
  }

  public attachVideo(relativePath: string) {
    this.testData.videoPath = relativePath;
  }

  private escapeHtml(text: string | null | undefined): string {
    if (!text) return '';
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m] || m);
  }

  public generateHTMLReport(): string {
    const timestamp = new Date().toLocaleString('en-US', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });

    const statusBadge = this.testData.status === 'PASS' 
      ? '<span style="background-color: #28a745; color: white; padding: 8px 16px; border-radius: 5px; font-weight: bold;">✅ PASSED</span>'
      : '<span style="background-color: #dc3545; color: white; padding: 8px 16px; border-radius: 5px; font-weight: bold;">❌ FAILED</span>';

    const errorSection = this.testData.errors.length > 0
      ? `
        <section style="margin-top: 30px; padding: 20px; background-color: #f8d7da; border-left: 4px solid #dc3545; border-radius: 5px;">
          <h2 style="color: #dc3545; margin-top: 0;">🚨 Errors Encountered</h2>
          <div style="background-color: white; padding: 15px; border-radius: 5px; overflow-x: auto;">
            ${this.testData.errors.map((err, idx) => `
              <div style="margin-bottom: 15px; padding: 10px; background-color: #fff3cd; border-left: 3px solid #ffc107; border-radius: 3px;">
                <strong>Error ${idx + 1}:</strong><br/>
                <code style="color: #721c24; word-break: break-word; display: block; white-space: pre-wrap;">${this.escapeHtml(err)}</code>
              </div>
            `).join('')}
          </div>
        </section>
      ` : '';
      
    const mediaSection = (this.testData.screenshotPath || this.testData.videoPath) 
      ? `
        <section style="margin-top: 30px; padding: 20px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 5px;">
          <h2 style="color: #856404; margin-top: 0;">📸 Failure Attachments</h2>
          <div style="background-color: white; padding: 15px; border-radius: 5px; display: flex; flex-direction: column; gap: 20px;">
            ${this.testData.screenshotPath ? `
              <div>
                <h3 style="margin-top:0;">Screenshot</h3>
                <img src="${this.escapeHtml(this.testData.screenshotPath)}" style="max-width: 100%; border: 1px solid #ccc; border-radius: 4px;" alt="Failure Screenshot" />
              </div>
            ` : ''}
            ${this.testData.videoPath ? `
              <div>
                <h3 style="margin-top:0;">Video</h3>
                <video src="${this.escapeHtml(this.testData.videoPath)}" controls style="max-width: 100%; border: 1px solid #ccc; border-radius: 4px;"></video>
              </div>
            ` : ''}
          </div>
        </section>
      ` : '';

    const lastResponseSection = this.testData.lastResponse
      ? `
        <section style="margin-top: 30px; padding: 20px; background-color: #d1ecf1; border-left: 4px solid #17a2b8; border-radius: 5px;">
          <h2 style="color: #17a2b8; margin-top: 0;">📡 Last API Response</h2>
          <div style="background-color: white; padding: 15px; border-radius: 5px; overflow-x: auto;">
            <pre style="margin: 0; background-color: #f5f5f5; padding: 15px; border-radius: 3px; font-size: 12px; line-height: 1.5; color: #333;">${this.escapeHtml(JSON.stringify(this.testData.lastResponse, null, 2))}</pre>
          </div>
        </section>
      ` : '';

    const stepsSection = this.testData.steps.length > 0
      ? `
        <section style="margin-top: 30px; padding: 20px; background-color: #e7f3ff; border-left: 4px solid #0066cc; border-radius: 5px;">
          <h2 style="color: #0066cc; margin-top: 0;">📋 Test Steps Executed</h2>
          <ol style="padding-left: 20px;">
            ${this.testData.steps.map(step => `
              <li style="margin-bottom: 8px; color: #333;">
                <strong>${this.escapeHtml(step.name)}:</strong> 
                <span style="color: ${step.status === 'PASS' ? '#28a745' : '#dc3545'}; font-weight: bold;">
                  ${step.status === 'PASS' ? '✅ Passed' : '❌ Failed'}
                </span>
              </li>
            `).join('')}
          </ol>
        </section>
      ` : '';

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Test Execution Report</title>
        <style>
          body { font-family: 'Segoe UI', sans-serif; padding: 20px; }
          .container { max-width: 1000px; margin: 0 auto; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🧪 Test Execution Report</h1>
          <p><strong>Started At:</strong> ${this.testData.startTime.toLocaleString()} &nbsp; | &nbsp; <strong>Duration:</strong> ${this.testData.duration || 'N/A'}</p>
          <div>${statusBadge}</div>
          ${stepsSection}
          ${mediaSection}
          ${errorSection}
          ${lastResponseSection}
        </div>
      </body>
      </html>
    `;
  }

  public saveHTMLReport(projectRoot: string): { timestampedReport: string; latestReport: string } {
    const htmlReport = this.generateHTMLReport();
    const reportsDir = path.join(projectRoot, 'test-reports');
    
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    const timestamp = Date.now();
    const reportFilename = `test-report-${timestamp}.html`;
    const reportPath = path.join(reportsDir, reportFilename);
    
    try {
      fs.writeFileSync(path.join(reportsDir, 'latest-report-path.txt'), reportPath, 'utf8');
    } catch (err) {}

    fs.writeFileSync(reportPath, htmlReport, 'utf-8');
    
    const latestReportPath = path.join(reportsDir, 'latest-report.html');
    fs.writeFileSync(latestReportPath, htmlReport, 'utf-8');

    // Throw error if failed to ensure CI fails the job
    if (this.testData.status === 'FAIL') {
      throw new Error('Test execution failed. Check HTML report for details.');
    }

    return { timestampedReport: reportPath, latestReport: latestReportPath };
  }
}
