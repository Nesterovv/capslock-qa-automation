import { defineConfig, devices } from '@playwright/test';
import { TIMEOUTS } from './utils/constants';

/**
 * Playwright Configuration for Capslock Global QA Assignment
 * Optimized for CI/CD pipeline execution with robust retry and reporting strategies
 */
export default defineConfig({
  // Test directory
  testDir: './tests',
  
  // Maximum time one test can run for
  timeout: TIMEOUTS.NAVIGATION,
  
  // Run tests in files in parallel
  fullyParallel: false,
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only - helps handle flaky network conditions
  retries: process.env.CI ? 2 : 0,
  
  // Opt out of parallel tests on CI for more stable results
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ['junit', { outputFile: 'test-results/junit.xml' }]
  ],
  
  // Shared settings for all projects
  use: {
    // Base URL for the application under test
    baseURL: 'https://test-qa.capslock.global',
    
    // Collect trace on failure for debugging
    trace: 'on-first-retry',
    
    // Screenshot on failure
    screenshot: 'only-on-failure',
    
    // Video on failure
    video: 'retain-on-failure',
    
    // Browser viewport
    viewport: { width: 1920, height: 1080 },
    
    // Maximum time for actions like click, fill, etc.
    actionTimeout: TIMEOUTS.MEDIUM,
    
    // Navigation timeout
    navigationTimeout: TIMEOUTS.NAVIGATION,
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Run headless in CI, headed locally for debugging
        headless: !!process.env.CI,
        // Launch options to handle macOS Chrome crash issues
        launchOptions: {
          args: [
            '--disable-dev-shm-usage',
            '--disable-blink-features=AutomationControlled',
            '--disable-features=TranslateUI',
            '--disable-background-timer-throttling',
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding',
          ],
        },
      },
    },
  ],
});
