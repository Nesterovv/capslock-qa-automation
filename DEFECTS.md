# Defects Report

**Project:** Capslock Consultation Form  
**URL:** https://test-qa.capslock.global/  
**Date:** December 29, 2025  
**Tested By:** Anton Nesterov

---

## Defect #1: ZIP Code Validation Requirements Unclear

**Severity:** HIGH  
**Status:** NEEDS CLARIFICATION

### Current Behavior:
- ZIP codes like "12345" or "11111" redirect to message: "Sorry, unfortunately we don't yet install in your area but if you'd like us to notify you when we do please enter your email address below"
- Only Michigan ZIP codes (48000-49999) proceed to multi-step form

### Questions for Product Team:

**Q1: What is the valid ZIP code range?**
- Should the form accept ALL US ZIP codes (00000-99999)?
- Or only specific service areas (e.g., Michigan: 48000-49999)?
- Current implementation: Only Michigan ZIP codes work

**Q2: Should ZIP codes be restricted to Michigan state only?**
- Current behavior suggests geo-restriction to Michigan
- Is this intentional or should other states be supported?

**Q3: Should ZIP code field accept special characters and letters?**
- Currently: Field accepts letters (e.g., "48A01") and shows error "Wrong ZIP code"
- Expected: Field should only accept numeric input (0-9)
- Recommendation: Add input mask or validation to prevent non-numeric characters

**Q4: Should user be able to enter more than 5 digits?**
- Currently: Field accepts 6+ digits (e.g., "482011") and shows error
- Expected: Field should have maxLength="5" attribute to prevent entering more than 5 digits
- Recommendation: Add HTML maxLength attribute and client-side validation

### Evidence:
- Screenshot: `defect-discovery-evidence/03a-zip-empty.png` (empty validation test)
- Screenshot: `defect-discovery-evidence/03b-zip-letters.png` (non-numeric input test)

---

## Defect #2: Telephone Number Cannot Start With 1

**Severity:** HIGH  
**Status:** CONFIRMED BUG

### Description:
Phone number validation incorrectly rejects valid US phone numbers that start with 1.

### Current Behavior:
- Phone numbers starting with "1" are rejected (e.g., "1234567890")
- Form shows validation error or blocks submission

### Expected Behavior:
- All valid 10-digit phone numbers should be accepted
- Area codes starting with 1 are NOT valid in US, but the first digit CAN be 1 for certain area codes
- Many valid US phone numbers can have 1 as the first digit (e.g., 123-456-7890)

### Impact:
- Users with valid phone numbers starting with 1 cannot complete the form
- This blocks legitimate customer submissions

### Test Case:
```typescript
// Valid phone number starting with 1
await phoneNumberInput.fill('1234567890');
await submitButton.click();
// Expected: Form submits successfully
// Actual: Validation error
```

### Evidence:
- Screenshot: `defect-discovery-evidence/04b-phone-starts-with-1.png`
- Form does not proceed to thank you page

---

## Defect #3: Email Confirmation Not Received After Submission

**Severity:** MEDIUM  
**Status:** NEEDS VERIFICATION

### Description:
After clicking "SUBMIT YOUR REQUEST" button, no confirmation email is received.

### Current Behavior:
1. User completes all 5 steps with valid data
2. Clicks "SUBMIT YOUR REQUEST" button
3. Redirects to /thankyou page
4. No confirmation email received

### Expected Behavior:
- User should receive confirmation email after successful form submission
- Email should include:
  - Submission confirmation
  - Consultation request details
  - Next steps information
  - Contact information

### Questions for Product Team:
**Q1: Should users receive an automatic confirmation email?**
**Q2: What is the expected email delivery time?**
**Q3: Is there a backend service configured for email sending?**

### Test Scenario:
```
1. Submit form with email: test@example.com
2. Wait 5 minutes
3. Check inbox for confirmation email
Result: No email received
```

### Recommendation:
- Verify email service integration
- Add email delivery to form submission workflow
- Consider showing "Check your email" message on thank you page

---

## Defect #4: Pagination Numbers Incorrect

**Severity:** MEDIUM  
**Status:** CONFIRMED BUG

### Description:
Steps 2 and 3 show the same pagination number "2 of 5".

### Current Behavior:
- Step 1 (ZIP Code): Shows "1 of 5" CORRECT
- Step 2 (Interests): Shows "2 of 5"  CORRECT
- Step 3 (Property Type): Shows "2 of 5" INCORRECT (should be "3 of 5")
- Step 4 (Name/Email): Shows correct number
- Step 5 (Phone): Shows correct number

### Expected Behavior:
Each step should display its correct sequential number:
- Step 1: "1 of 5"
- Step 2: "2 of 5"
- Step 3: "3 of 5"
- Step 4: "4 of 5"
- Step 5: "5 of 5"

### Impact:
- Confuses users about their progress
- Poor user experience
- Makes form appear unprofessional

### Evidence:
- Screenshot: `defect-discovery-evidence/05-step3-progress.png`
- Shows Step 3 displaying "2 of 5" instead of "3 of 5"

### Recommended Fix:
Update progress indicator component to correctly track current step number.

---

## Defect #5: Interests Step Has No Required Validation

**Severity:** HIGH  
**Status:** CONFIRMED BUG

### Description:
Step 2 "Why are you interested in a walk-in tub?" allows user to proceed without selecting any option.

### Current Behavior:
1. User navigates to Step 2 (Interests)
2. User clicks "Next" button WITHOUT selecting any checkbox
3. Form proceeds to Step 3 (Property Type)
4. No validation error shown

### Expected Behavior:
- At least ONE interest must be selected before proceeding
- Clicking "Next" without selection should:
  - Display validation error message
  - Prevent navigation to next step
  - Highlight the required field

### Available Options:
- Independence
- Safety
- Therapy
- Other

### Test Case:
```typescript
await consultationPage.fillStep1ZipCode('48201');
// Step 2: Don't select any interests
await consultationPage.interestsNextButton.click();
// Expected: Error message, stays on Step 2
// Actual: Proceeds to Step 3 without validation
```

### Impact:
- Collects incomplete data
- Users may skip important information
- Reduces quality of lead data

### Evidence:
- Screenshot: `defect-discovery-evidence/06a-interests-before.png` (before clicking Next without selection)
- Screenshot: `defect-discovery-evidence/06b-interests-after.png` (after clicking Next - proceeds to Step 3)

### Recommended Fix:
```javascript
// Add validation before allowing navigation
function validateInterests() {
  const checkboxes = document.querySelectorAll('input[type="checkbox"][name="interests"]');
  const isChecked = Array.from(checkboxes).some(cb => cb.checked);
  
  if (!isChecked) {
    showError("Please select at least one option");
    return false;
  }
  return true;
}

// Call validation on Next button click
nextButton.addEventListener('click', (e) => {
  if (!validateInterests()) {
    e.preventDefault();
  }
});
```

---

## Defect #6: Phone Number Accepts More Than 10 Digits

**Severity:** HIGH  
**Status:** CONFIRMED BUG

### Description:
Phone number field accepts 11+ digits when requirement specifies exactly 10 digits.

### Current Behavior:
- User enters 11-digit phone: "12345678901"
- Form submits successfully
- Redirects to /thankyou page

### Expected Behavior:
- Phone number must be EXACTLY 10 digits
- 11+ digit phone numbers should be REJECTED
- Show validation error: "Phone number must be exactly 10 digits"

### Test Case:
```typescript
await phoneNumberInput.fill('12345678901'); // 11 digits
await submitButton.click();
// Expected: Validation error, stays on Step 5
// Actual: Form submits, redirects to /thankyou
```

### Evidence:
- Screenshot: `defect-discovery-evidence/04a-phone-too-long.png`
- Shows phone field accepting 13+ characters with formatting

### Recommended Fix:
```html
<input 
  type="tel" 
  name="phoneNumber" 
  pattern="[0-9]{10}" 
  maxLength="10"
  placeholder="XXX-XXX-XXXX"
  required
/>
```

---


## Defect #7: Console Errors on Page Load

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Reliability

### Description:
Page loads with console errors indicating missing resources (404).

### Current Behavior:
- Console shows error: "Failed to load resource: the server responded with a status of 404 ()"
- Error appears immediately on page load

### Expected Behavior:
- Page should load without console errors
- All resources should be available and load successfully

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Open browser DevTools console (F12)
3. Observe console errors

### Impact:
- Console errors can indicate broken functionality
- May affect JavaScript execution
- Poor developer experience and debugging difficulty

### Evidence:
- Screenshot: `defect-discovery-evidence/01-initial-load.png`
- Console log captured by automated testing

### Recommended Fix:
- Identify and fix missing resources returning 404
- Verify all asset paths are correct
- Remove references to non-existent files

---

## Defect #8: Failed Network Requests - Video Files

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Reliability

### Description:
Multiple video files fail to load on page load with ERR_ABORTED errors.

### Current Behavior:
Failed video files (5 requests):
1. `jets.a6ddb15c.mp4` - ERR_ABORTED
2. `heroVideo.8d2d517c.mp4` - ERR_ABORTED (2 instances)
3. `generalView.62fc1a67.mp4` - ERR_ABORTED (2 instances)

### Expected Behavior:
- All video resources should load successfully
- No failed network requests

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Open DevTools Network tab
3. Monitor for failed requests
4. Observe ERR_ABORTED for multiple video files

### Impact:
- Videos may not display or play correctly
- Poor user experience
- Page appears broken or incomplete
- Performance impact from retried requests

### Evidence:
- Screenshot: `defect-discovery-evidence/01-initial-load.png`
- Network logs showing 5 failed video requests

### Recommended Fix:
- Verify video file paths are correct
- Ensure videos are deployed and accessible
- Consider lazy loading optimization for videos
- Add error handling for missing videos

---

## Defect #9: Multiple Form Instances on Page

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Functional

### Description:
Page contains 2 complete form instances with duplicate ZIP code inputs.

### Current Behavior:
- Found 2 ZIP code input fields
- Indicates 2 complete consultation forms on the page
- Users can interact with either form

### Expected Behavior:
- Single form instance per page
- Clear, unambiguous form for users to complete

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Inspect page DOM
3. Count ZIP code input fields: `document.querySelectorAll('input[placeholder*="zip" i]').length`
4. Result: 2 fields found

### Impact:
- User confusion - which form to fill?
- Potential for submitting wrong form
- Automation challenges - which form to target?
- Inconsistent behavior between forms
- Data quality issues if forms behave differently

### Evidence:
- Screenshot: `defect-discovery-evidence/02-duplicate-forms.png`
- Automated test found 2 form instances

### Recommended Fix:
- Remove duplicate form instance
- Keep only one visible form
- If multiple forms needed for layout, hide one with CSS
- Ensure only one form is interactive

---

## Defect #10: Critical Accessibility Violations

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Accessibility (A11y)

### Description:
Axe accessibility scan detected 2 critical/serious WCAG violations affecting screen reader users.

### Violations Found:

**1. aria-hidden-focus (Serious)**
- **Issue:** Carousel slide items have `aria-hidden="true"` but `tabindex="0"`
- **Impact:** Screen readers hide element but keyboard focus can reach it
- **Affected Elements:** 2 carousel slides (data-slick-index="3" and "4")
- **WCAG:** 4.1.2 Name, Role, Value (Level A)

**2. button-name (Critical)**
- **Issue:** Video play buttons have no accessible label or text
- **Impact:** Screen reader users cannot identify button purpose
- **Affected Elements:** 2 video play buttons (`<button class="play"></button>`)
- **WCAG:** 4.1.2 Name, Role, Value (Level A)

### Expected Behavior:
- All interactive elements should be keyboard accessible OR hidden from keyboard
- All buttons should have discernible text for screen readers
- No critical WCAG violations

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Run axe-core accessibility scan
3. Review violations with impact "critical" or "serious"

### Impact:
- **Severity: HIGH** - Blocks users with disabilities
- Screen reader users cannot use video controls
- Keyboard users encounter hidden focusable elements
- WCAG 2.0 Level A non-compliance
- Legal risk under ADA/Section 508

### Evidence:
- Screenshot: `defect-discovery-evidence/08-accessibility-violations.png`
- Axe report with detailed violations
- 2 critical violations, 2 instances each

### Recommended Fix:

**For aria-hidden-focus:**
```html
<!-- Remove tabindex or set to -1 for hidden elements -->
<div class="sliderPrev__item" aria-hidden="true" tabindex="-1">
```

**For button-name:**
```html
<!-- Add aria-label to play buttons -->
<button class="play" aria-label="Play video">
  <span class="sr-only">Play video</span>
</button>
```

### References:
- [Deque: aria-hidden-focus](https://dequeuniversity.com/rules/axe/4.11/aria-hidden-focus)
- [Deque: button-name](https://dequeuniversity.com/rules/axe/4.11/button-name)

---

## Defect #11: No Back Button in Multi-Step Form

**Severity:** MEDIUM  
**Status:** CONFIRMED BUG  
**Type:** UX

### Description:
Multi-step form lacks Back button, preventing users from correcting previous step data.

### Current Behavior:
- Users can only move forward through form steps
- No Back button visible in form navigation
- Users cannot return to previous step to edit information
- Only option is to refresh page and start over

### Expected Behavior:
- Back button available on Steps 2-5
- Clicking Back returns to previous step
- Previously entered data preserved when navigating back
- Clear navigation between steps

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Complete Step 1 (ZIP code)
3. Arrive at Step 2 (Interests)
4. Look for Back button
5. Result: No Back button found

### Impact:
- Poor user experience
- Users must restart form to correct mistakes
- Increased form abandonment rate
- Frustration for users who mistype information
- Not following multi-step form best practices

### Use Case:
User enters wrong ZIP code in Step 1, realizes error in Step 4 when entering email. Must refresh page and lose all data to correct ZIP code.

### Evidence:
- Screenshot: `defect-discovery-evidence/09-no-back-button.png`
- No back navigation found in form UI

### Recommended Fix:
Add Back button to Steps 2-5:
```html
<div class="form-navigation">
  <button type="button" class="btn-back" onclick="goToPreviousStep()">
    ← Back
  </button>
  <button type="button" class="btn-next" onclick="goToNextStep()">
    Next →
  </button>
</div>
```

### Best Practices:
- Show progress indicator
- Enable both forward and backward navigation
- Preserve form data when navigating
- Allow users to review and edit all steps

---

## Defect #12: Thank You Page URL Missing Hyphen

**Severity:** MEDIUM  
**Status:** CONFIRMED BUG  
**Type:** Content/SEO

### Description:
Thank you page URL uses `/thankyou` (no hyphen) instead of the more standard `/thank-you` format.

### Current Behavior:
- Success redirect goes to: `https://test-qa.capslock.global/thankyou`
- URL has no hyphen between words

### Expected Behavior:
- URL should follow standard convention: `https://test-qa.capslock.global/thank-you`
- Hyphenated URLs are more readable and SEO-friendly
- Consistent with URL naming best practices

### Reproduction Steps:
1. Complete and submit the consultation form
2. Observe redirect URL after successful submission
3. Result: `/thankyou` (no hyphen)

### Impact:
- Reduced SEO value (hyphenated URLs rank better)
- Harder to read/remember for users
- Inconsistent with industry best practices
- May affect marketing materials if URL needs to be shared

### Evidence:
- Actual URL: https://test-qa.capslock.global/thankyou
- Browser screenshot showing URL

### Recommended Fix:
- Update route from `/thankyou` to `/thank-you`
- Add 301 redirect from old URL to new URL for any existing links
- Update all references in codebase

### SEO Best Practices:
- Use hyphens (not underscores) in URLs
- Separate words for better readability
- Search engines treat hyphens as word separators

---

## Defect #13: Outdated Headline Date "In 2020"

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Content

### Description:
Main headline references "In 2020..." but current date is December 2025, making content appear outdated and stale.

### Current Behavior:
- Headline reads: "Here's Why So Many Seniors Have Added This Walk-In Bath In 2020..."
- Date is 5+ years old

### Expected Behavior:
- Remove specific year reference entirely
- Use evergreen copy: "Here's Why So Many Seniors Are Adding This Walk-In Bath"
- OR update to current year: "In 2025"

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. View hero section headline
3. Observe "In 2020..." text with ellipsis

### Impact:
- Makes website appear unmaintained
- Reduces user trust and credibility
- Suggests product information is outdated
- Poor first impression for visitors
- Unnecessary ellipsis adds to unprofessional appearance

### Evidence:
- Screenshot: `defect-discovery-evidence/10-homepage-issues.png`
- Shows "In 2020..." prominently in headline

### Recommended Fix:
```html
<!-- Current -->
<h1>Here's Why So Many Seniors Have Added This Walk-In Bath In 2020...</h1>

<!-- Recommended -->
<h1>Here's Why So Many Seniors Are Adding This Walk-In Bath</h1>
```

---

## Defect #14: Geotargeting Mismatch - Milan vs American

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Content/Localization

### Description:
Page displays conflicting geographic messaging: "Available in Province of Milan" header alongside "PROUDLY AMERICAN" badge.

### Current Behavior:
- Top of page: "Available in Province of Milan"
- Image overlay: "PROUDLY AMERICAN" badge with US flag
- Both messages visible simultaneously

### Expected Behavior:
- Consistent geographic messaging throughout page
- If targeting Italy: Remove American badge, use Italian language/currency
- If targeting USA: Remove Milan reference, use US states/cities

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Observe top header: "Available in Province of Milan"
3. Scroll to hero image
4. Observe "PROUDLY AMERICAN" badge overlay

### Impact:
- User confusion about service availability
- Contradictory branding messages
- Suggests website misconfiguration
- May deter legitimate customers unsure of eligibility
- Undermines trust and professionalism

### Evidence:
- Screenshot: `defect-discovery-evidence/10-homepage-issues.png`
- Shows both "Province of Milan" and "PROUDLY AMERICAN" visible

### Recommended Fix:
- Implement proper geotargeting based on user IP
- Show "Available in Michigan" (or user's US state) for US visitors
- Show appropriate country-specific messaging
- Remove conflicting badges
- Consider: "Available in Your Area" with dynamic city/state detection

---

## Defect #15: Grammar Error - "good night sleep"

**Severity:** MEDIUM  
**Status:** CONFIRMED BUG  
**Type:** Content/Grammar

### Description:
Testimonial text contains grammatical error: "good night sleep" missing article "a" and possessive.

### Current Behavior:
- Text reads: "...relax me for a good night sleep."
- Missing article and incorrect possessive form

### Expected Behavior:
- Correct grammar: "...relax me for a good night's sleep."
- Use possessive form "night's" with article "a"

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Read testimonial quote in hero section
3. Find phrase "good night sleep"

### Impact:
- Unprofessional appearance
- Reduces credibility of testimonial
- Poor attention to detail
- Suggests lack of quality control

### Evidence:
- Screenshot: `defect-discovery-evidence/10-homepage-issues.png`
- Shows testimonial: "for a good night sleep"

### Recommended Fix:
```html
<!-- Current -->
"...relax me for a good night sleep."

<!-- Corrected -->
"...relax me for a good night's sleep."
```

---

## Defect #16: Grammar Error - "work great"

**Severity:** MEDIUM  
**Status:** CONFIRMED BUG  
**Type:** Content/Grammar

### Description:
Testimonial uses informal/incorrect grammar: "Hydrotherapy jets work great" instead of proper adverb form.

### Current Behavior:
- Text reads: "Hydrotherapy jets work great on my arthritic joints"
- Uses adjective "great" instead of adverb "well"

### Expected Behavior:
- Formal/correct grammar: "Hydrotherapy jets work well on my arthritic joints"
- OR: "Hydrotherapy jets are great for my arthritic joints"
- Use proper adverb form to modify verb "work"

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Read testimonial quote in hero section
3. Find phrase "jets work great"

### Impact:
- Informal/casual tone may not suit target audience
- Grammatically incorrect for professional website
- Reduces perceived quality of content
- Medical product testimonials should use formal grammar

### Evidence:
- Screenshot: `defect-discovery-evidence/10-homepage-issues.png`
- Shows testimonial: "Hydrotherapy jets work great on my arthritic joints"

### Recommended Fix:
```html
<!-- Current -->
"Hydrotherapy jets work great on my arthritic joints"

<!-- Corrected Option 1 -->
"Hydrotherapy jets work well on my arthritic joints"

<!-- Corrected Option 2 -->
"The hydrotherapy jets are great for my arthritic joints"
```

---

## Defect #17: Vague Feature Description - "Bath walls"

**Severity:** LOW  
**Status:** CONFIRMED BUG  
**Type:** Content/UX

### Description:
Features list includes "Bath walls" with no additional description or benefit, unlike all other features.

### Current Behavior:
- Feature bullet point simply states: "Bath walls"
- No descriptive detail about material, benefit, or feature
- All other features have meaningful descriptions

### Expected Behavior:
- Provide descriptive detail similar to other features
- Examples:
  - "Durable acrylic bath walls"
  - "Easy-to-clean wall panels"
  - "Water-resistant wall system"
  - "Antimicrobial wall surfaces"

### Comparison with Other Features:
- ✓ "Patented leak-free door system" (descriptive)
- ✓ "Easy-to-grip handrail" (descriptive)
- ✓ "Slip-resistant surface" (descriptive)
- ✗ "Bath walls" (vague, no detail)

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Scroll to features list
3. Observe "Bath walls" bullet point
4. Compare with other detailed feature descriptions

### Impact:
- Provides no value to potential customers
- Appears incomplete or placeholder text
- Reduces perceived product quality
- Missed opportunity to highlight feature benefits

### Evidence:
- Browser snapshot shows: "Bath wall" at line 70
- Feature list in hero section

### Recommended Fix:
Replace vague "Bath walls" with descriptive feature:
- "Durable acrylic bath walls"
- "Low-maintenance wall panels"
- "Seamless bath wall installation"
- Or remove if not a key selling feature

---

## Defect #18: Unsubstantiated Patent Claim

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Legal/Compliance

### Description:
Feature claims "Patented leak-free door system" without providing patent number, which may violate FTC advertising guidelines.

### Current Behavior:
- Feature lists: "Patented leak-free door system"
- No patent number provided
- No link to patent information
- Claim cannot be verified by consumers

### Expected Behavior:
- If truly patented: Include patent number (e.g., "Patented leak-free door system (US Patent #X,XXX,XXX)")
- If patent pending: State "Patent-pending leak-free door system"
- If not patented: Remove "patented" and use "Proprietary leak-free door system"

### Legal Context:
FTC advertising guidelines require:
- Substantiation of product claims
- Patent claims should be verifiable
- Deceptive advertising penalties can be significant

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Scroll to features list
3. Find "Patented leak-free door system"
4. Search for patent number
5. Result: No patent number provided

### Impact:
- **CRITICAL:** Potential FTC violation if claim is false
- Legal liability risk
- Consumer trust issues if unverifiable
- Competitors may challenge claim
- Class action lawsuit risk

### Evidence:
- Browser snapshot line 55: "Patented leak-free door system"
- Screenshot: `defect-discovery-evidence/10-homepage-issues.png`
- No patent number visible anywhere on page

### Recommended Fix:

**Option 1 (If patented):**
```html
Patented leak-free door system (US Patent #X,XXX,XXX)
```

**Option 2 (If patent pending):**
```html
Patent-pending leak-free door system
```

**Option 3 (If not patented):**
```html
Proprietary leak-free door system
```

### Legal References:
- [FTC Advertising Guidelines](https://www.ftc.gov/business-guidance/advertising-marketing)
- Patent claims require substantiation
- False patent marking can result in penalties

---

## Defect #19: No Primary CTA Above the Fold

**Severity:** MEDIUM  
**Status:** CONFIRMED BUG  
**Type:** UX/Conversion

### Description:
Homepage lacks a prominent call-to-action (CTA) or lead capture form in the hero section above the fold.

### Current Behavior:
- Hero section shows headline, image, and product description
- No visible "Get Started" or "Request Quote" button
- Form only appears after scrolling down
- Users must scroll to find consultation form

### Expected Behavior:
- Primary CTA button visible in hero section
- Clear action for interested users (e.g., "Get Free Estimate", "Book Consultation")
- OR: Simplified lead form (ZIP code + email) above the fold
- Immediate conversion opportunity for motivated visitors

### Industry Best Practices:
- Hero sections should include primary CTA
- Lead generation sites typically show form immediately
- Mobile users especially need quick access to CTA
- "Above the fold" CTA can increase conversions by 20-30%

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Observe hero section (no scrolling)
3. Look for primary action button or form
4. Result: Must scroll to find form

### Impact:
- Reduced conversion rate
- Increased bounce rate for motivated visitors
- Poor mobile UX (small screens show less content)
- Missed lead generation opportunities
- Users may leave before finding form

### Evidence:
- Screenshot: `defect-discovery-evidence/10-homepage-issues.png`
- Hero section shows product info but no prominent CTA

### Recommended Fix:
Add prominent CTA button in hero section:
```html
<section class="hero">
  <h1>Here's Why So Many Seniors Are Adding This Walk-In Bath</h1>
  <p class="testimonial">...</p>
  
  <!-- Add this -->
  <button class="cta-primary" onclick="scrollToForm()">
    Get Your Free Estimate
  </button>
  <!-- OR inline form -->
  <form class="quick-form">
    <input type="text" placeholder="Enter ZIP Code">
    <button type="submit">Get Started</button>
  </form>
</section>
```

---

## Defect #20: Email Validation Accepts Invalid Format (Missing TLD)

**Severity:** HIGH  
**Status:** CONFIRMED BUG  
**Type:** Functional/Validation

### Description:
Email field accepts invalid email addresses missing Top-Level Domain (TLD), such as `user@domain` without `.com`, `.org`, etc.

### Current Behavior:
- User can enter email: `user@domain` (missing TLD)
- Form accepts and proceeds to Step 5 (Phone Number)
- No validation error shown
- Invalid email format passes through

### Expected Behavior:
- Email field should validate proper email format
- Must include TLD (e.g., `.com`, `.net`, `.org`)
- Show validation error for invalid format
- Prevent form progression with invalid email
- Valid format: `user@domain.com`

### Reproduction Steps:
1. Navigate to https://test-qa.capslock.global/
2. Complete Steps 1-3 (ZIP, Interests, Property Type)
3. Arrive at Step 4 (Name & Email)
4. Enter Name: "John Doe"
5. Enter Email: "user@domain" (no TLD)
6. Click "Go To Estimate" button
7. **Result:** Form accepts invalid email and proceeds to Step 5

### Impact:
- **Critical data quality issue** - Invalid emails collected
- Cannot send confirmation emails to invalid addresses
- Broken email communication with customers
- Wasted sales leads (cannot contact users)
- Email bounce rate will be 100% for these submissions
- Database pollution with invalid data
- Potential security vulnerability (email injection)

### Test Cases:

**Invalid emails that should be REJECTED:**
- `user@domain` (missing TLD) ✗ Currently ACCEPTED
- `user@` (missing domain) - Needs testing
- `@domain.com` (missing username) - Needs testing
- `user domain.com` (missing @) - Needs testing
- `user@@domain.com` (double @) - Needs testing

**Valid emails that should be ACCEPTED:**
- `user@domain.com` ✓
- `user@subdomain.domain.com` ✓
- `user.name@domain.co.uk` ✓

### Evidence:
- Screenshot: `defect-discovery-evidence/15a-email-validation-before.png` (Step 4 form)
- Screenshot: `defect-discovery-evidence/15b-email-invalid-typed.png` (Invalid email entered)
- Screenshot: `defect-discovery-evidence/15c-email-invalid-result.png` (Form accepted, moved to Step 5)

### Recommended Fix:

**HTML5 Pattern Validation:**
```html
<input 
  type="email" 
  name="email" 
  pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
  placeholder="Enter Your Email"
  required
  title="Please enter a valid email address (e.g., user@domain.com)"
/>
```

**JavaScript Validation:**
```javascript
function validateEmail(email) {
  // Check for basic format with TLD
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!regex.test(email)) {
    showError("Please enter a valid email address with domain (e.g., user@domain.com)");
    return false;
  }
  
  // Additional check: ensure TLD has at least 2 characters
  const parts = email.split('.');
  const tld = parts[parts.length - 1];
  
  if (tld.length < 2) {
    showError("Please enter a valid email address");
    return false;
  }
  
  return true;
}
```

### Related Standards:
- **RFC 5322:** Email address format specification
- **WHATWG HTML:** Email input type validation
- Email must contain `@` and at least one `.` after `@`
- TLD (Top-Level Domain) is mandatory for valid emails

### Business Impact:
- Lost revenue from unreachable leads
- Customer frustration (no confirmation received)
- Reduced conversion rate
- Increased support tickets ("I didn't receive email")
- Data compliance issues (storing invalid personal data)

---

## Summary

| Defect ID | Title | Severity | Type | Status | Evidence |
|-----------|-------|----------|------|--------|----------|
| #1 | ZIP Code Validation Requirements Unclear | HIGH | Functional | NEEDS CLARIFICATION | `03a-zip-empty.png`, `03b-zip-letters.png` |
| #2 | Telephone Number Cannot Start With 1 | HIGH | Functional | CONFIRMED | `04b-phone-starts-with-1.png` |
| #3 | Email Confirmation Not Received | MEDIUM | Functional | NEEDS VERIFICATION | N/A |
| #4 | Pagination Numbers Incorrect | MEDIUM | UX | CONFIRMED | `05-step3-progress.png` |
| #5 | Interests Step Has No Required Validation | HIGH | Functional | CONFIRMED | `06a-interests-before.png`, `06b-interests-after.png` |
| #6 | Phone Number Accepts >10 Digits | HIGH | Functional | CONFIRMED | `04a-phone-too-long.png` |
| #7 | Console Errors on Page Load | HIGH | Reliability | CONFIRMED | `01-initial-load.png` |
| #8 | Failed Network Requests - Video Files | HIGH | Reliability | CONFIRMED | `01-initial-load.png` |
| #9 | Multiple Form Instances on Page | HIGH | Functional | CONFIRMED | `02-duplicate-forms.png` |
| #10 | Critical Accessibility Violations | HIGH | Accessibility | CONFIRMED | `08-accessibility-violations.png` |
| #11 | No Back Button in Multi-Step Form | MEDIUM | UX | CONFIRMED | `09-no-back-button.png` |
| #12 | Thank You Page URL Missing Hyphen | MEDIUM | Content/SEO | CONFIRMED | Page URL inspection |
| #13 | Outdated Headline Date "In 2020" | HIGH | Content | CONFIRMED | `10-homepage-issues.png` |
| #14 | Geotargeting Mismatch - Milan vs American | HIGH | Content | CONFIRMED | `10-homepage-issues.png` |
| #15 | Grammar Error - "good night sleep" | MEDIUM | Content | CONFIRMED | `10-homepage-issues.png` |
| #16 | Grammar Error - "work great" | MEDIUM | Content | CONFIRMED | `10-homepage-issues.png` |
| #17 | Vague Feature Description - "Bath walls" | LOW | Content | CONFIRMED | Page inspection |
| #18 | Unsubstantiated Patent Claim | HIGH | Legal/Compliance | CONFIRMED | `10-homepage-issues.png` |
| #19 | No Primary CTA Above the Fold | MEDIUM | UX/Conversion | CONFIRMED | `10-homepage-issues.png` |
| #20 | Email Validation Accepts Invalid Format (Missing TLD) | HIGH | Functional/Validation | CONFIRMED | `15a-email-validation-before.png`, `15b-email-invalid-typed.png`, `15c-email-invalid-result.png` |

---

## Statistics

**Total Defects:** 20

**By Severity:**
- **HIGH:** 11 defects
- **MEDIUM:** 8 defects
- **LOW:** 1 defect

**By Type:**
- **Functional/Validation:** 6 defects
- **Content:** 5 defects
- **UX:** 3 defects
- **Reliability:** 2 defects
- **Accessibility:** 1 defect
- **Legal/Compliance:** 1 defect
- **SEO:** 1 defect
- **Conversion:** 1 defect

**By Status:**
- **CONFIRMED:** 17 defects
- **NEEDS CLARIFICATION:** 1 defect
- **NEEDS VERIFICATION:** 1 defect

---

## Defect Categories

### Critical Business Impact (Immediate Fix Required):
1. #18 - Unsubstantiated Patent Claim (Legal risk)
2. #20 - Email Validation Accepts Invalid Format (Data quality, lost leads)
3. #13 - Outdated Headline Date (Credibility)
4. #14 - Geotargeting Mismatch (User confusion)
5. #2 - Phone Number Validation Bug (Blocks users)
6. #7/#8 - Console/Network Errors (Reliability)

### High Priority (Fix Before Launch):
1. #1 - ZIP Code Validation (Needs clarification)
2. #5 - Interests Validation Missing (Data quality)
3. #6 - Phone Accepts >10 Digits (Validation bug)
4. #9 - Duplicate Forms (User confusion)
5. #10 - Accessibility Violations (ADA compliance)

### Medium Priority (Quality & UX):
1. #4 - Pagination Bug (User experience)
2. #11 - No Back Button (UX improvement)
3. #12 - URL Hyphenation (SEO best practice)
4. #15/#16 - Grammar Errors (Professional quality)
5. #19 - No CTA Above Fold (Conversion optimization)

### Low Priority (Polish):
1. #17 - Vague Feature Copy (Content improvement)

### Needs Investigation:
1. #3 - Email Confirmation (Backend verification needed)

---

