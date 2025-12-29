/**
 * Centralized Test Data
 * Valid requirements: ZIP(5 digits, Michigan), Phone(10 digits), Email(valid format)
 */

export const VALID_USER = {
  name: 'John Doe',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phoneNumber: '5551234567',
  zipCode: '48201',
};

export const INVALID_INPUTS = {
  zipCode: {
    tooShort: '4820',
    tooLong: '482011',
    withLetters: '48A01',
    empty: '',
    outOfArea: '12345',
  },
  
  phoneNumber: {
    tooShort: '555123456',
    tooLong: '55512345678',
    withLetters: '555TESTING',
    withSpecialChars: '555-123-4567',
    empty: '',
  },
  
  email: {
    missingAt: 'johndoe.example.com',
    missingDomain: 'john.doe@',
    missingTLD: 'john.doe@example',
    invalidFormat: 'john.doe@.com',
    withSpaces: 'john doe@example.com',
    empty: '',
  },
  
  firstName: {
    empty: '',
  },
  
  lastName: {
    empty: '',
  },
};

export const EXPECTED_URLS = {
  homePage: 'https://test-qa.capslock.global/',
  thankYouPage: 'https://test-qa.capslock.global/thankyou',
  thankYouPatterns: [
    /\/thankyou/i,
    /\/thank-you/i,
    /\/success/i,
  ],
};

export const VALIDATION_MESSAGES = {
  requiredField: 'Please fill out this field.',
  invalidEmail: 'Please include an \'@\' in the email address.',
  invalidZip: 'Please match the requested format.',
  invalidPhone: 'Please match the requested format.',
  email: 'Please include an \'@\' in the email address.',
};

export const VALIDATION_PATTERNS = {
  zipCode: /^\d{5}$/,
  phoneNumber: /^\d{10}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

export const TIMEOUTS = {
  shortWait: 1000,
  mediumWait: 3000,
  longWait: 5000,
};

export const MULTI_STEP_FORM = {
  step1: {
    zipCode: '48201',
  },
  step2: {
    interests: ['Safety'],
  },
  step3: {
    propertyType: 'Owned House / Condo',
  },
  step4: {
    name: 'John Doe',
    email: 'john.doe@example.com',
  },
  step5: {
    phoneNumber: '5551234567',
  },
};

export const MICHIGAN_ZIP_CODES = {
  detroit: '48201',
  annArbor: '48103',
  grandRapids: '49503',
  lansing: '48933',
  flint: '48502',
};

export const generateValidUser = (overrides?: Partial<typeof VALID_USER>) => {
  const timestamp = Date.now();
  const michiganZips = Object.values(MICHIGAN_ZIP_CODES);
  const randomZip = michiganZips[Math.floor(Math.random() * michiganZips.length)];
  
  return {
    name: `TestUser${timestamp}`,
    firstName: `TestUser${timestamp}`,
    lastName: `Automation${timestamp}`,
    email: `test${timestamp}@example.com`,
    phoneNumber: '5551234567',
    zipCode: randomZip,
    ...overrides,
  };
};
