# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

The Tractor Store is an e-commerce platform built as a **Micro-Frontend (MFE) architecture** using Angular 19 + Module Federation inside an **Nx monorepo**. Three independent domain teams own vertical slices of the user journey:

| Domain | MFE App | Pages | Backend Module |
|--------|---------|-------|----------------|
| `[explore]` | `mfe-explore` | Home, Category, Stores | `catalog_` |
| `[decide]` | `mfe-decide` | Product detail, variant selector | `inventory_` |
| `[checkout]` | `mfe-checkout` | Cart, Payment form, Order summary | `cart_` & `order_` |

An **App Shell** (host) orchestrates them via Module Federation — it does **not** know the remotes at build-time; they are loaded at runtime via `remoteEntry.js`.

## Tech Stack

- **Angular 19** — standalone components only, no NgModules
- **Nx monorepo** with `pnpm` workspaces
- **Module Federation** for runtime MFE loading
- **Angular Signals** for reactive state (`signal()`, `computed()`)
- **Angular Elements** to expose MFEs as Web Components (Shadow DOM)
- **TailwindCSS** + CSS Custom Properties as Design Tokens
- **Storybook** for component isolation
- **Jest** for unit tests, **Playwright + MSW** for E2E

## Commands

Once the Nx workspace is initialized, the standard commands are:

```bash
# Install dependencies
pnpm install

# Serve a specific app
nx serve mfe-explore
nx serve mfe-decide
nx serve mfe-checkout
nx serve app-shell

# Build only affected projects (used in CI)
nx affected --target=build

# Run unit tests
nx test mfe-explore
nx test mfe-explore --testFile=src/app/components/product-card.spec.ts  # single file

# Run all tests affected by changes
nx affected --target=test

# E2E tests
nx e2e app-shell-e2e

# Lint
nx lint mfe-explore

# Storybook
nx storybook mfe-explore
```

## Architecture: Key Patterns

### State Management (Signals)
Each MFE manages its **own isolated state** — no shared global store between MFEs:
```
User Action → Actions (mutate immutably) → Store (WritableSignal) → Selectors (computed()) → Reactive UI
```
Never couple an MFE's state signals to another MFE's store directly.

### MFE Communication
MFEs communicate exclusively via **typed Custom Events** on the DOM:
```typescript
// Emitting (mfe-decide)
window.dispatchEvent(new CustomEvent('checkout:cart-updated', { detail: { sku, qty } }));

// Listening (app-shell or mfe-checkout)
window.addEventListener('checkout:cart-updated', handler);
```
Define event names and payload shapes in a shared type library.

### Styling Contract (Shadow DOM)
Angular Elements expose components inside Shadow DOM. This means:
- **Regular global CSS is blocked** at the Shadow DOM boundary
- **CSS Custom Properties (design tokens)** are the only way to style across the boundary:
  ```css
  /* host-level token */
  :root { --color-primary: #c00; }
  /* inside Shadow DOM — this works */
  button { background: var(--color-primary); }
  ```
Never pass styles directly into MFE components; use tokens.

### Shared Dependencies (Module Federation Singletons)
Angular, RxJS, and any shared UI library must be declared as **singleton** shared dependencies in each MFE's `module-federation.config.ts` to avoid loading the framework multiple times.

### API Contract
- Backend exposes REST APIs documented with **OpenAPI**
- Error responses follow **RFC 7807 Problem Details** format
- Authentication is **stateless JWT**
- Base URL pattern: `/api/{domain}/{resource}` (e.g., `POST /api/cart/items`)

## Quality Gates

SonarCloud blocks any PR that does not meet:
- **≥ 80%** overall test coverage, **≥ 85%** on new code
- **0 bugs, 0 vulnerabilities**

The CI pipeline runs `nx affected` to compile and test only changed projects, so each MFE must have meaningful Jest unit coverage independently.

## CI/CD

- **CI (on PR):** `nx affected --target=build,test,lint` → SonarCloud scan
- **CD (on merge to main):** Docker build → deploy to **Vercel** (frontend)
- No manual deployments — every merge to `main` triggers a release

## Repo Structure (expected)

```
apps/
  app-shell/          # Module Federation host
  mfe-explore/        # [explore] domain
  mfe-decide/         # [decide] domain
  mfe-checkout/       # [checkout] domain
  app-shell-e2e/      # Playwright E2E suite
libs/
  shared/
    ui/               # Design system components (Angular Elements)
    tokens/           # CSS Custom Properties definitions
    types/            # Shared TypeScript interfaces and Custom Event types
    data-access/      # HTTP clients / API service base classes
```
