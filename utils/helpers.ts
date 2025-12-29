import { Locator } from '@playwright/test';
import { TIMEOUTS, WAIT_STATES } from './constants';

/**
 * Helper utilities for common operations
 * Reduces code duplication and provides consistent behavior
 */

/**
 * Wait for element to become visible with standard timeout
 */
export async function waitForVisible(locator: Locator, timeout: number = TIMEOUTS.MEDIUM): Promise<void> {
  await locator.waitFor({ state: WAIT_STATES.VISIBLE, timeout });
}

/**
 * Wait for element to be attached to DOM
 */
export async function waitForAttached(locator: Locator): Promise<void> {
  await locator.waitFor({ state: WAIT_STATES.ATTACHED });
}

/**
 * Wait for next step to appear after form progression
 */
export async function waitForNextStep(nextStepLocator: Locator): Promise<void> {
  await waitForVisible(nextStepLocator, TIMEOUTS.MEDIUM);
}

/**
 * Type-safe error for invalid form options
 */
export class InvalidFormOptionError extends Error {
  constructor(optionType: string, providedValue: string, validOptions: string[]) {
    super(
      `Invalid ${optionType}: "${providedValue}". Valid options are: ${validOptions.join(', ')}`
    );
    this.name = 'InvalidFormOptionError';
  }
}

