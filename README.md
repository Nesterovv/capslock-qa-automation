## Capslock QA Automation Framework

Production-grade Playwright automation framework with TypeScript for testing the Capslock consultation form.

**Target:** `https://test-qa.capslock.global/`  
**Framework:** Playwright + TypeScript  
**Pattern:** Page Object Model

## Installation

```bash
npm install
npx playwright install
```

## Running Tests

```bash
# Run all tests
npm test

# Run with UI
npm run test:headed

# Run specific test
npx playwright test tests/consultation-form.spec.ts

# View report
npm run test:report
```

## Project Structure

```
├── data/test-data.ts           # Test data
├── pages/ConsultationPage.ts   # Page Object Model
├── tests/consultation-form.spec.ts # Test scenarios
├── playwright.config.ts        # Config
└── package.json
```

## Requirements Being Tested

1. ZIP Code: Exactly 5 digits, Michigan only (48000-49999)
2. Phone: Exactly 10 digits
3. Email: Valid format with @, domain, TLD
4. All fields required
5. Success: Redirect to /thankyou

## Form Structure

5-step wizard:
- Step 1: ZIP Code
- Step 2: Interests
- Step 3: Property Type  
- Step 4: Name and Email
- Step 5: Phone Number

## Test Scenarios

### Happy Path
- Complete form with valid Michigan ZIP → Redirect to /thankyou

### Validation Tests
- ZIP: Too short/long, letters, out of area, empty
- Phone: Too short/long, letters, special chars, empty
- Email: Missing @, missing domain, invalid format, empty
- Required: Empty name, empty email

## CI/CD Configuration

Framework is CI-ready with:
- Headless execution
- Retry logic (2 retries)
- Artifacts on failure
- HTML + JSON reporting

### GitHub Actions Example

```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm test
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: report
          path: playwright-report/
```

---

## Written Evaluation

### Question 1: Automating Change Detection

Implement multi-layered strategy:

**DOM-Based Detection:**
- Hash comparisons of critical elements
- Baseline snapshots in version control
- Alert on structural changes

**Visual Regression:**
- Percy or Applitools integration
- Pixel-perfect screenshots
- AI-powered comparison
- Threshold-based approvals

**Contract Testing:**
- API contract validation
- Backend response monitoring

**Synthetic Monitoring:**
- Production health checks every 5-15 minutes
- Immediate alerting on failures

**CI/CD Integration:**
- Full regression on PRs
- Block deployments on failures
- Automated baseline updates

---

### Question 2: Tools & AI Integration

**Recommended Stack:**
- Testing: Playwright
- CI/CD: GitHub Actions
- Visual Regression: Percy / Applitools
- Reporting: Allure / ReportPortal
- Test Data: Faker.js

**AI Integration:**

1. **Code Generation:**
   - GitHub Copilot for test scenarios
   - ChatGPT for complex implementations

2. **Test Maintenance:**
   - Applitools AI self-healing locators
   - Mabl auto-remediation

3. **Test Data Generation:**
   ```typescript
   async function generateTestUser() {
     const response = await openai.chat.completions.create({
       model: "gpt-4",
       messages: [{
         role: "user",
         content: "Generate realistic US user data"
       }]
     });
     return JSON.parse(response.choices[0].message.content);
   }
   ```

4. **Failure Analysis:**
   - ReportPortal ML categorization
   - Auto-detect flaky tests

**Expected ROI:**
- 40% less maintenance time
- 60% fewer flaky tests
- 50% faster authoring
- 80% faster debugging

---

### Question 3: Most Challenging Situation

**Challenge:** Stabilizing flaky test suite in fintech microservices environment

**Initial State:**
- 35% flakiness rate
- 2-hour execution time
- 60% increase in production incidents

**Root Causes:**
- Shared test database race conditions
- Hard-coded waits instead of smart waits
- Brittle XPath locators
- No test isolation
- Environment instability

**Solutions:**

**Phase 1 - Immediate Stabilization:**
- Replaced arbitrary waits with smart waits
- Added retry logic and exponential backoff
- Implemented unique test data generators
- Database cleanup between tests

**Phase 2 - Structural Improvements:**
- Migrated to Playwright with POM
- Used semantic locators
- Created quarantine suite for flaky tests
- Implemented test sharding

**Phase 3 - Cultural Change:**
- Made test maintenance part of Definition of Done
- Built flakiness dashboard
- Created test authoring guidelines
- Regular training workshops

**Results After 6 Months:**
- Flakiness: 35% → <2%
- Execution time: 2 hours → 18 minutes
- Production incidents: -75%
- Deployment frequency: Weekly → 3x daily
- Coverage: 60% → 85%

**Key Learnings:**
1. Reliability before expansion
2. Test behavior, not implementation
3. Modern tooling solves many issues
4. Developer ownership critical
5. Incremental progress with visible metrics

---

**Framework Version:** 1.0.0  
**Last Updated:** December 2025
