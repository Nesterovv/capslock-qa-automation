import { test, expect } from '@playwright/test';
import { ConsultationPage } from '../pages/ConsultationPage';
import { VALID_USER, INVALID_INPUTS, EXPECTED_URLS, MICHIGAN_ZIP_CODES } from '../data/test-data';

/**
 * Test Suite: Multi-Step Consultation Form
 * Tests implement strict requirements. Failures indicate website bugs.
 * Requirements: ZIP(5 digits, Michigan), Phone(10 digits), Email(valid format), All fields required
 */
test.describe('Consultation Form - Multi-Step Flow', () => {
  let consultationPage: ConsultationPage;

  test.beforeEach(async ({ page }) => {
    consultationPage = new ConsultationPage(page);
    await consultationPage.goto();
    await page.waitForLoadState('networkidle');
  });

  test('should successfully submit complete multi-step form with valid data', async ({ page }) => {
    const formData = {
      zipCode: MICHIGAN_ZIP_CODES.detroit,
      interests: ['Safety'],
      propertyType: 'Owned House / Condo',
      name: VALID_USER.name,
      email: VALID_USER.email,
      phoneNumber: VALID_USER.phoneNumber,
    };
    
    await consultationPage.submitCompleteForm(formData);
    
    await expect(page).toHaveURL(EXPECTED_URLS.thankYouPage, { timeout: 10000 });
    await expect(page).toHaveTitle(/thank you/i);
  });

  test('Should reject ZIP code with less than 5 digits', async ({ page }) => {
    const invalidZip = INVALID_INPUTS.zipCode.tooShort;
    const currentURL = page.url();
    
    await consultationPage.fillStep1ZipCode(invalidZip);
    
    const hasError = await consultationPage.hasZipCodeError();
    expect(hasError).toBe(true);
    await expect(page).toHaveURL(currentURL);
  });

  test('Should reject ZIP code with more than 5 digits', async ({ page }) => {
    const invalidZip = INVALID_INPUTS.zipCode.tooLong;
    const currentURL = page.url();
    
    await consultationPage.fillStep1ZipCode(invalidZip);
    
    const hasError = await consultationPage.hasZipCodeError();
    expect(hasError).toBe(true);
    await expect(page).toHaveURL(currentURL);
  });

  test('Should reject ZIP code containing letters', async ({ page }) => {
    const invalidZip = INVALID_INPUTS.zipCode.withLetters;
    const currentURL = page.url();
    
    await consultationPage.fillStep1ZipCode(invalidZip);
    
    const hasError = await consultationPage.hasZipCodeError();
    expect(hasError).toBe(true);
    await expect(page).toHaveURL(currentURL);
  });

  test('Should block ZIP codes outside Michigan service area', async ({ page }) => {
    const outOfAreaZip = INVALID_INPUTS.zipCode.outOfArea;
    
    await consultationPage.fillStep1ZipCode(outOfAreaZip);
    
    await expect(page.locator('text=/sorry.*unfortunately/i').first()).toBeVisible({ timeout: 5000 });
  });

  test('Should reject email without @ symbol', async ({ page }) => {
    const formData = {
      zipCode: MICHIGAN_ZIP_CODES.detroit,
      interests: ['Safety'],
      propertyType: 'Owned House / Condo',
      name: VALID_USER.name,
      email: INVALID_INPUTS.email.missingAt,
      phoneNumber: VALID_USER.phoneNumber,
    };
    
    await consultationPage.fillStep1ZipCode(formData.zipCode);
    await consultationPage.safetyCheckbox.waitFor({ state: 'visible', timeout: 10000 });
    
    await consultationPage.fillStep2Interests(formData.interests);
    await consultationPage.ownedHouseRadio.waitFor({ state: 'visible', timeout: 10000 });
    
    await consultationPage.fillStep3PropertyType(formData.propertyType);
    await consultationPage.nameInput.waitFor({ state: 'visible', timeout: 10000 });
    
    await consultationPage.nameInput.fill(formData.name);
    await consultationPage.emailInput.fill(formData.email);
    await consultationPage.goToEstimateButton.click();
    
    const validationMessage = await consultationPage.getValidationMessage(consultationPage.emailInput);
    expect(validationMessage).not.toBe('');
    expect(validationMessage.length).toBeGreaterThan(0);
  });

  test('Should reject email with missing domain', async ({ page }) => {
    const formData = {
      email: INVALID_INPUTS.email.missingDomain,
    };
    
    await consultationPage.navigateToStep4();
    
    await consultationPage.nameInput.fill(VALID_USER.name);
    await consultationPage.emailInput.fill(formData.email);
    await consultationPage.goToEstimateButton.click();
    
    await consultationPage.emailInput.waitFor({ state: 'attached' });
    const validationMessage = await consultationPage.getValidationMessage(consultationPage.emailInput);
    expect(validationMessage).not.toBe('');
  });

  test('Should reject phone number with less than 10 digits', async ({ page }) => {
    const formData = {
      phoneNumber: INVALID_INPUTS.phoneNumber.tooShort,
    };
    
    await consultationPage.navigateToStep5({
      name: VALID_USER.name,
      email: VALID_USER.email,
    });
    
    await consultationPage.phoneNumberInput.fill(formData.phoneNumber);
    await consultationPage.submitButton.click();
    
    await page.waitForLoadState('networkidle');
    const isOnThankYou = await consultationPage.isOnThankYouPage();
    expect(isOnThankYou).toBe(false);
  });

  test('Should reject phone number containing letters', async ({ page }) => {
    const phoneNumber = INVALID_INPUTS.phoneNumber.withLetters;
    
    await consultationPage.navigateToStep5({
      name: VALID_USER.name,
      email: VALID_USER.email,
    });
    
    await consultationPage.phoneNumberInput.fill(phoneNumber);
    await consultationPage.submitButton.click();
    
    await page.waitForLoadState('networkidle');
    const isOnThankYou = await consultationPage.isOnThankYouPage();
    expect(isOnThankYou).toBe(false);
  });

  test('Should reject submission when email is empty', async ({ page }) => {
    await consultationPage.navigateToStep4();
    
    await consultationPage.nameInput.fill(VALID_USER.name);
    await consultationPage.goToEstimateButton.click();
    
    await consultationPage.emailInput.waitFor({ state: 'attached' });
    const validationMessage = await consultationPage.getValidationMessage(consultationPage.emailInput);
    expect(validationMessage).not.toBe('');
  });
});

test.describe('Consultation Form - Behavior and UX', () => {
  let consultationPage: ConsultationPage;

  test.beforeEach(async ({ page }) => {
    consultationPage = new ConsultationPage(page);
    await consultationPage.goto();
  });

  test('Should display ZIP code input on page load', async () => {
    await expect(consultationPage.zipCodeInput).toBeVisible();
  });

  test('should allow typing in ZIP code field', async () => {
    await consultationPage.zipCodeInput.fill('48201');
    const value = await consultationPage.zipCodeInput.inputValue();
    expect(value).toBe('48201');
  });

  test('Should navigate through all 5 steps with valid data', async ({ page }) => {
    await consultationPage.fillStep1ZipCode(MICHIGAN_ZIP_CODES.detroit);
    await consultationPage.safetyCheckbox.waitFor({ state: 'visible', timeout: 10000 });
    await expect(consultationPage.safetyCheckbox).toBeVisible();
    
    await consultationPage.fillStep2Interests(['Safety']);
    await consultationPage.ownedHouseRadio.waitFor({ state: 'visible', timeout: 10000 });
    await expect(consultationPage.ownedHouseRadio).toBeVisible();
    
    await consultationPage.fillStep3PropertyType('Owned House / Condo');
    await consultationPage.nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await expect(consultationPage.nameInput).toBeVisible();
    
    await consultationPage.fillStep4NameAndEmail(VALID_USER.name, VALID_USER.email);
    await consultationPage.phoneNumberInput.waitFor({ state: 'visible', timeout: 10000 });
    await expect(consultationPage.phoneNumberInput).toBeVisible();
    
    await consultationPage.fillStep5PhoneAndSubmit(VALID_USER.phoneNumber);
    await expect(page).toHaveURL(/thankyou/i, { timeout: 10000 });
  });
});
