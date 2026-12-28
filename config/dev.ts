export const config = {
  ENV: 'dev',
  BASE_URL: process.env.BASE_URL || 'https://demo.hitechdairy.in',
  API_BASE_URL: process.env.API_BASE_URL || 'https://demo.hitechdairy.in',
  DB_HOST: process.env.DB_HOST || '52.66.60.185',
  DB_PORT: parseInt(process.env.DB_PORT || '3306', 10),
  DB_NAME: process.env.DB_NAME || 'demohitechdairy',
  DB_USER: process.env.DB_USER || 'appuser',
  // Secrets should ideally be injected via process.env in CI/CD, 
  // falling back to local defaults for convenience in dev environment
  DB_PASS: process.env.DB_PASS || 'Appuser@1234',
  TEST_USER_EMAIL: process.env.TEST_USER_EMAIL || 'VasundharaDairy',
  TEST_USER_PASS: process.env.TEST_USER_PASS || 'Vasundhara$2026',
  LOG_LEVEL: process.env.LOG_LEVEL || 'debug'
};
