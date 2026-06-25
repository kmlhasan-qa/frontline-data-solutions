/// <reference types="node" />

import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(
  (globalThis as { process?: { env?: { CI?: string } } }).process?.env?.CI
);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,

  reporter: [
    ['html', { open: 'never' }],
    ['list']
  ],

  use: {
    baseURL: 'https://www.saucedemo.com',

    // Keep traces for debugging
    trace: 'on',

    // Record video for test execution
    video: 'on',

    // Capture screenshots
    screenshot: 'on'
  },

  projects: [

    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome']
      }
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox']
      }
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari']
      }
    },
    
    //Mobile device are optional, but can be enabled if needed
    {
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 7']
      }
    },
    {
      name: 'mobile-safari',
      use: {
        ...devices['iPhone 14']
      }
    }
    
  ]
});