import { Page, Locator } from '@playwright/test';
import { TIMEOUTS } from '../utils/constants';
import { waitForVisible, waitForNextStep, waitForAttached, InvalidFormOptionError } from '../utils/helpers';
import { DEFAULT_FORM_DATA } from '../data/test-data';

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
    await waitForVisible(this.zipCodeInput, TIMEOUTS.LONG);
    await this.zipCodeInput.scrollIntoViewIfNeeded();
    await waitForAttached(this.zipCodeInput);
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
    await waitForVisible(this.zipCodeInput, TIMEOUTS.MEDIUM);
    await this.zipCodeInput.fill(zipCode);
    await waitForVisible(this.zipCodeNextButton);
    await this.zipCodeNextButton.click();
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
      await waitForAttached(card);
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
    
    if (!interestMap[interest]) {
      throw new InvalidFormOptionError('interest', interest, Object.keys(interestMap));
    }
    
    return interestMap[interest];
  }

  /**
   * Step 3: Select property type and click Next
   * Elements are clickable cards, use click() not check()
   */
  async fillStep3PropertyType(propertyType: string) {
    const card = this.getPropertyTypeRadio(propertyType);
    await card.click();
    await waitForAttached(card);
    await this.propertyTypeNextButton.click();
  }

  private getPropertyTypeRadio(propertyType: string): Locator {
    const propertyTypeMap: { [key: string]: Locator } = {
      'Owned House / Condo': this.ownedHouseRadio,
      'Rental Property': this.rentalPropertyRadio,
      'Mobile Home': this.mobileHomeRadio,
    };
    
    const exactMatch = propertyTypeMap[propertyType];
    if (exactMatch) return exactMatch;
    
    if (propertyType.includes('Owned') || propertyType.includes('Condo') || propertyType.includes('House')) {
      return this.ownedHouseRadio;
    } else if (propertyType.includes('Rental')) {
      return this.rentalPropertyRadio;
    } else if (propertyType.includes('Mobile')) {
      return this.mobileHomeRadio;
    }
    
    throw new InvalidFormOptionError('property type', propertyType, Object.keys(propertyTypeMap));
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
    await waitForVisible(this.zipCodeInput, TIMEOUTS.MEDIUM);
    await this.fillStep1ZipCode(data.zipCode);
    await waitForNextStep(this.safetyCheckbox);
    
    await this.fillStep2Interests(data.interests);
    await waitForNextStep(this.ownedHouseRadio);
    
    await this.fillStep3PropertyType(data.propertyType);
    await waitForNextStep(this.nameInput);
    
    await this.fillStep4NameAndEmail(data.name, data.email);
    await waitForNextStep(this.phoneNumberInput);
    
    await this.fillStep5PhoneAndSubmit(data.phoneNumber);
    await this.page.waitForURL(/\/thankyou/i, { timeout: TIMEOUTS.MEDIUM });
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
    await this.page.waitForURL(/\/thankyou/i, { timeout: TIMEOUTS.MEDIUM });
  }

  async isOnThankYouPage(): Promise<boolean> {
    return this.page.url().includes('/thankyou');
  }

  async isFormVisible(): Promise<boolean> {
    return await this.zipCodeInput.isVisible() || await this.nameInput.isVisible();
  }

  /**
   * Navigate to Step 4 with default or custom data
   */
  async navigateToStep4(data?: {
    zipCode?: string;
    interests?: string[];
    propertyType?: string;
  }) {
    const zipCode = data?.zipCode ?? DEFAULT_FORM_DATA.zipCode;
    const interests = data?.interests ?? DEFAULT_FORM_DATA.interests;
    const propertyType = data?.propertyType ?? DEFAULT_FORM_DATA.propertyType;
    
    await this.fillStep1ZipCode(zipCode);
    await waitForNextStep(this.safetyCheckbox);
    
    await this.fillStep2Interests(interests);
    await waitForNextStep(this.ownedHouseRadio);
    
    await this.fillStep3PropertyType(propertyType);
    await waitForNextStep(this.nameInput);
  }

  /**
   * Navigate to Step 5 with default or custom data
   */
  async navigateToStep5(data?: {
    zipCode?: string;
    interests?: string[];
    propertyType?: string;
    name?: string;
    email?: string;
  }) {
    await this.navigateToStep4(data);
    
    const name = data?.name ?? DEFAULT_FORM_DATA.name;
    const email = data?.email ?? DEFAULT_FORM_DATA.email;
    
    await this.fillStep4NameAndEmail(name, email);
    await waitForNextStep(this.phoneNumberInput);
  }
}
