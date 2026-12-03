# Orbit Demo — Safe Development Plan

## Product boundary

Orbit is currently a static, fictional rewards-interface demo. Points, levels, streaks, and activity are sample data with no cash value. The demo does not create accounts, collect personal information, or support payments, deposits, withdrawals, identity checks, or software downloads.

Do not present the demo as a live financial service or imply that sample points are redeemable.

## Phase 1: Define the real service before promotion

- Document the actual product, customer benefit, operating company, and support contact.
- Identify target regions and obtain appropriate legal and regulatory review before offering financial or cash-reward features.
- Publish accurate eligibility, pricing, reward, privacy, and cancellation terms before making any offer.
- Do not advertise a feature, payout, return, or service that is not already available and verifiable.

**Gate:** No public product or reward claims until the service and its terms are verified.

## Phase 2: Build a transparent, opt-in landing experience

- Explain what the product does, who operates it, and whether the experience is a demo or a live service.
- Use a clear, voluntary call to action; do not send unsolicited bulk messages or rotate accounts or URLs to evade platform rules.
- Use privacy-conscious analytics and collect only data necessary for a stated purpose.
- Provide accessible contact, privacy, and terms links.

**Gate:** Review copy for accuracy, accessibility, privacy, and platform-policy compliance.

## Phase 3: Use trusted distribution and safe onboarding

- Keep the current experience available as a browser-based demo.
- For a production app, distribute through official app stores or a standards-compliant PWA flow; do not bypass operating-system security warnings.
- Use established authentication practices if accounts are later introduced.
- Teach password hygiene, multi-factor authentication, link verification, and safe recovery practices. Never ask users to disclose passwords, one-time codes, or recovery phrases.

**Gate:** Security and privacy review before collecting account data or releasing an app.

## Phase 4: Keep rewards honest and bounded

- Keep points fictional and non-redeemable in the demo.
- If a legitimate rewards program is later approved, publish exact eligibility, caps, timing, funding, and redemption terms before launch.
- Do not tie rewards to deposits, identity submission, or transaction volume unless independently reviewed, lawful in each region, fully funded, and described without misleading claims.
- Show progress calculations that are internally consistent and explain what each level means.

**Gate:** No real-value rewards until legal, operational, and financial reviews are complete.

## Phase 5: Validate and operate responsibly

- Test mobile layout, accessibility, browser compatibility, and clear demo disclosures.
- Track opt-in conversion, task completion, support requests, and complaints without collecting unnecessary personal data.
- Set support and incident-response ownership before inviting public users.
- Review claims and terms whenever the service changes.

## Current implementation

- Responsive static dashboard with Overview, Activity, Milestones, and Learn views.
- Sample-only points, check-in, and lesson interactions; changes reset on refresh.
- Public preview: <https://goldenbrics1-boop.github.io/orbit-rewards/>

## Explicitly out of scope

- Unsolicited mass outreach or ban-evasion tactics.
- App-store or browser-security bypasses and direct sideloading instructions.
- Fake or unverified payout, withdrawal, investment, or deposit-bonus claims.
- Collection of identity documents, biometric data, passwords, one-time codes, or recovery phrases in this demo.
- Device fingerprinting or cross-account surveillance.
