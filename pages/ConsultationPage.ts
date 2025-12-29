import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Multi-Step Consultation Form
 * 5-step wizard: ZIP Code → Interests → Property Type → Name/Email → Phone Number → /thankyou
 */
export class ConsultationPage {
  readonly page: Page;
  
  readonly zipCodeInput: Locator;
  readonly zipCodeNextButton: Locator;
  readonly zipCodeErrorMessage: Locator;
  
  readonly independenceCheckbox: Locator;
  readonly safetyCheckbox: Locator;
  readonly therapyCheckbox: Locator;
  readonly otherCheckbox: Locator;
  readonly interestsNextButton: Locator;
  
  readonly ownedHouseRadio: Locator;
  readonly rentalPropertyRadio: Locator;
  readonly mobileHomeRadio: Locator;
  readonly propertyTypeNextButton: Locator;
  
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly goToEstimateButton: Locator;
  
  readonly phoneNumberInput: Locator;
  readonly submitButton: Locator;
  
  readonly progressIndicator: Locator;
  readonly formContainer: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Note: Page has 3 "Next" buttons - carousel(nth 0), form1(nth 1), form2(nth 2)
    this.zipCodeInput = page.getByPlaceholder(/enter zip code/i).first();
    this.zipCodeNextButton = page.getByRole('button', { name: /next/i }).nth(1);
    this.zipCodeErrorMessage = page.locator('text=Wrong ZIP code.');
    
    // Step 2 elements are clickable cards, not semantic checkboxes
    this.independenceCheckbox = page.getByText('Independence', { exact: true }).first();
    this.safetyCheckbox = page.getByText('Safety', { exact: true }).first();
    this.therapyCheckbox = page.getByText('Therapy', { exact: true }).first();
    this.otherCheckbox = page.getByText('Other', { exact: true }).first();
    this.interestsNextButton = page.getByRole('button', { name: /next/i }).nth(1);
    
    // Step 3 elements are clickable cards, not semantic radio buttons
    this.ownedHouseRadio = page.getByText('Owned House / Condo', { exact: true }).first();
    this.rentalPropertyRadio = page.getByText('Rental Property', { exact: true }).first();
    this.mobileHomeRadio = page.getByText('Mobile Home', { exact: true }).first();
    this.propertyTypeNextButton = page.getByRole('button', { name: /next/i }).nth(1);
    
    this.nameInput = page.getByPlaceholder(/enter your name/i).first();
    this.emailInput = page.getByPlaceholder(/enter your email/i).first();
    this.goToEstimateButton = page.getByRole('button', { name: /estimate/i }).first();
    
    this.phoneNumberInput = page.getByPlaceholder(/xxx.*xxx.*xxxx/i).first();
    this.submitButton = page.getByRole('button', { name: /submit.*request/i }).first();
    
    this.progressIndicator = page.locator('text=/\\d+ of \\d+/').first();
    this.formContainer = page.locator('form').first();
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForLoadState('domcontentloaded');
    await this.zipCodeInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.zipCodeInput.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(1000);
  }

  async getCurrentStep(): Promise<number | null> {
    try {
      const text = await this.progressIndicator.textContent();
      const match = text?.match(/(\d+) of \d+/);
      return match ? parseInt(match[1]) : null;
    } catch {
      return null;
    }
  }

  /**
   * Step 1: Enter ZIP code and click Next
   * Validation triggers on button click
   */
  async fillStep1ZipCode(zipCode: string) {
    await this.zipCodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.zipCodeInput.fill(zipCode);
    await this.page.waitForTimeout(500);
    await this.zipCodeNextButton.click();
    await this.page.waitForTimeout(3000);
  }

  async hasZipCodeError(): Promise<boolean> {
    return await this.zipCodeErrorMessage.isVisible();
  }

  /**
   * Step 2: Select interests and click Next
   * Elements are clickable cards, use click() not check()
   */
  async fillStep2Interests(interests: string[]) {
    for (const interest of interests) {
      const card = this.getInterestCheckbox(interest);
      await card.click();
      await this.page.waitForTimeout(300);
    }
    await this.interestsNextButton.click();
  }

  private getInterestCheckbox(interest: string): Locator {
    const interestMap: { [key: string]: Locator } = {
      'Independence': this.independenceCheckbox,
      'Safety': this.safetyCheckbox,
      'Therapy': this.therapyCheckbox,
      'Other': this.otherCheckbox,
    };
    return interestMap[interest] || this.otherCheckbox;
  }

  /**
   * Step 3: Select property type and click Next
   * Elements are clickable cards, use click() not check()
   */
  async fillStep3PropertyType(propertyType: string) {
    const card = this.getPropertyTypeRadio(propertyType);
    await card.click();
    await this.page.waitForTimeout(300);
    await this.propertyTypeNextButton.click();
  }

  private getPropertyTypeRadio(propertyType: string): Locator {
    if (propertyType.includes('Owned') || propertyType.includes('Condo') || propertyType.includes('House')) {
      return this.ownedHouseRadio;
    } else if (propertyType.includes('Rental')) {
      return this.rentalPropertyRadio;
    } else {
      return this.mobileHomeRadio;
    }
  }

  /**
   * Step 4: Enter name and email, click Go To Estimate
   * Validation triggers on button click
   */
  async fillStep4NameAndEmail(name: string, email: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.goToEstimateButton.click();
  }

  /**
   * Step 5: Enter phone number and click Submit
   * Validation triggers on button click
   */
  async fillStep5PhoneAndSubmit(phoneNumber: string) {
    await this.phoneNumberInput.fill(phoneNumber);
    await this.submitButton.click();
  }

  /**
   * Complete entire multi-step form submission
   * Steps must be performed sequentially
   */
  async submitCompleteForm(data: {
    zipCode: string;
    interests: string[];
    propertyType: string;
    name: string;
    email: string;
    phoneNumber: string;
  }) {
    await this.zipCodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.fillStep1ZipCode(data.zipCode);
    
    await this.page.waitForTimeout(2000);
    await this.safetyCheckbox.waitFor({ state: 'visible', timeout: 15000 });
    await this.fillStep2Interests(data.interests);
    
    await this.page.waitForTimeout(1000);
    await this.ownedHouseRadio.waitFor({ state: 'visible', timeout: 10000 });
    await this.fillStep3PropertyType(data.propertyType);
    
    await this.page.waitForTimeout(1000);
    await this.nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.fillStep4NameAndEmail(data.name, data.email);
    
    await this.page.waitForTimeout(1000);
    await this.phoneNumberInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.fillStep5PhoneAndSubmit(data.phoneNumber);
    
    await this.page.waitForTimeout(2000);
  }

  async getValidationMessage(fieldLocator: Locator): Promise<string> {
    return await fieldLocator.evaluate((el: HTMLInputElement) => el.validationMessage);
  }

  async isFieldInvalid(fieldLocator: Locator): Promise<boolean> {
    const validity = await fieldLocator.evaluate((el: HTMLInputElement) => el.validity.valid);
    return !validity;
  }

  getCurrentURL(): string {
    return this.page.url();
  }

  async waitForThankYouPage() {
    await this.page.waitForURL(/\/thankyou/i, { timeout: 10000 });
  }

  async isOnThankYouPage(): Promise<boolean> {
    return this.page.url().includes('/thankyou');
  }

  async isFormVisible(): Promise<boolean> {
    return await this.zipCodeInput.isVisible() || await this.nameInput.isVisible();
  }

  /**
   * Navigate to Step 4 with valid data
   */
  async navigateToStep4() {
    await this.fillStep1ZipCode('48201');
    await this.page.waitForTimeout(1000);
    await this.safetyCheckbox.waitFor({ state: 'visible', timeout: 10000 });
    
    await this.fillStep2Interests(['Safety']);
    await this.page.waitForTimeout(1000);
    await this.ownedHouseRadio.waitFor({ state: 'visible', timeout: 10000 });
    
    await this.fillStep3PropertyType('Owned House / Condo');
    await this.page.waitForTimeout(1000);
    await this.nameInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Navigate to Step 5 with valid data
   */
  async navigateToStep5(nameData: { name: string; email: string }) {
    await this.navigateToStep4();
    await this.fillStep4NameAndEmail(nameData.name, nameData.email);
    await this.page.waitForTimeout(1000);
    await this.phoneNumberInput.waitFor({ state: 'visible', timeout: 10000 });
  }
}
