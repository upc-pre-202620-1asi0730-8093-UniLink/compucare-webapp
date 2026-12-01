# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.1.0] - 2026-12-01

### Added
- The plan catalog shows how many devices each plan covers (Básico 5, Empresarial 15, Integral 20).

### Changed
- Card payments use Stripe test mode instead of Culqi sandbox, because Culqi requires a RUC to enable its test environment. The card number is entered in Stripe's secure field and only a PaymentMethod id (`pm_...`) reaches the API (`pk_test_` keys only).
- Quotations, plan subscriptions, renewals and the first month on company sign-up are paid with Stripe test cards.
- The demo API accepts Stripe test PaymentMethods.
- Plan features in the subscription catalog are translated (Spanish and English).

## [3.0.0] - 2026-11-30

### Added
- Culqi Checkout in sandbox mode (test keys and test cards only): card numbers are entered in Culqi's form and only a one-time token reaches the API.
- Pay approved quotations, plan subscriptions, renewals and the first month on company sign-up with Culqi sandbox.

### Changed
- The demo API accepts Culqi test tokens and uses the same plan prices as the REST API.
- Documentation of the Culqi sandbox configuration and test cards.

## [2.0.0] - 2026-11-30

### Added
- Integration with the CompuCare Platform REST API (ASP.NET Core) through Axios, with JWT bearer authentication; the interface language is sent so API errors are localized.
- Deployment as an Azure Static Web App: production API base URL, SPA navigation fallback and GitHub Actions workflow.
- Translations for every screen and for domain labels and statuses.
- Automatic refresh of ticket and quotation queues between users.
- Link back to the landing page from the sign-in screens.
- Test accounts and sample data in `docs/test-data.md`.

## [1.0.0] - 2026-11-30

### Added
- Vue 3 + Vite web application organized by bounded context, with Pinia stores, PrimeVue components and Vue Router guards by role.
- BC01 Identity and Access: sign-in, company sign-up with an optional plan, password recovery, employees and profile.
- BC02 Equipment: company locations, equipment inventory with filters, assignment to employees and device history.
- BC03 Subscriptions: company dashboard, plan subscription and renewal, support-hour balance and preventive maintenance scheduling.
- BC04 Service Requests: issue reporting for employees, ticket assignment for UniLink support and the technician workflow.
- BC05 Quotations: quotation history, approval or rejection and a simulated payment receipt.
- Spanish and English language switcher.
- JSON Server demo API with the business rules of each bounded context.
