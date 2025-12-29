/**
 * Framework Constants
 * Centralized configuration for timeouts, wait states, and magic numbers
 */

export const TIMEOUTS = {
  SHORT: 5000,
  MEDIUM: 10000,
  LONG: 15000,
  NAVIGATION: 30000,
} as const;

export const WAIT_STATES = {
  VISIBLE: 'visible',
  ATTACHED: 'attached',
  HIDDEN: 'hidden',
  DETACHED: 'detached',
} as const;

export const LOCATOR_OPTIONS = {
  DEFAULT_TIMEOUT: TIMEOUTS.MEDIUM,
  LONG_TIMEOUT: TIMEOUTS.LONG,
  SHORT_TIMEOUT: TIMEOUTS.SHORT,
} as const;

