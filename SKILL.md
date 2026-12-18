---
name: web-storybook-visual-documentation
description: >-
  Use when: Documenting a design system or shared UI library so engineers and designers can inspect every component variant. Builds comprehensive Storybook 8+ component documentation with CSF 3.0 stories, interactive `play` function tests, accessibility addon checks, and dark/RTL/viewport decorators. Produces: Configured `.storybook/main.ts` and `.storybook/preview.ts` with theme/RTL toolbars. | Kích hoạt khi cần: Tài liệu Component Storybook và Interaction Stories - Xây dựng hệ thống tài liệu component Storybook 8+ toàn diện với stories CSF 3.0, kiểm thử tương tác qua hàm play, kiểm tra accessibility addon và decorator dark/RTL/viewport..
---

# Storybook Component Catalogs and Interaction Stories (Tài liệu Component Storybook và Interaction Stories)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-storybook-visual-documentation`
> **VI Summary:** Xây dựng hệ thống tài liệu component Storybook 8+ toàn diện với stories CSF 3.0, kiểm thử tương tác qua hàm play, kiểm tra accessibility addon và decorator dark/RTL/viewport.

## 1. When to Use / Khi nào kích hoạt
- Documenting a design system or shared UI library so engineers and designers can inspect every component variant.
- Writing automated interaction tests inside stories using `play` functions (`@storybook/test`) for modals, forms, and dropdowns.
- Integrating `@storybook/addon-a11y` to catch WCAG violations per component state before merge.
- Setting up visual regression testing (Chromatic or Playwright) against deterministic component stories.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Use Component Story Format 3.0 (CSF 3) with TypeScript `Meta<typeof Component>` and `StoryObj<typeof meta>` for full arg type safety.
- Every component catalog should cover Default, Edge Cases (long text, empty, loading, error), and Interactive States.
- Keep stories deterministic: mock dates, random IDs, and network calls (via MSW) so visual snapshots never flake.
- Colocate `*.stories.tsx` next to components and run Storybook `test-runner` or Vitest addon in CI.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Storybook & Framework Version** | Storybook version (e.g., 8.x), renderer (`@storybook/react-vite`, `nextjs`, `vue3-vite`), and styling setup. |
| **Target Components** | Components to document, including complex stateful widgets (dialogs, comboboxes, forms, tables). |
| **Global Decorators** | Required theme providers, i18n/RTL wrappers, router mocks, or MSW API handlers. |
| **Testing & CI Goals** | Whether `play` interaction tests, `addon-a11y` assertions, or visual snapshots run in CI. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Configure Preview Decorators and Global Toolbars
  - Set up `.storybook/preview.ts` with global CSS imports, theme switcher (`light`/`dark`), locale/RTL direction toolbar, and viewport presets.
  - Configure `tags: ['autodocs']` and clean `argTypes` controls for interactive documentation.

### Step 2: Author CSF 3.0 Stories Across Variant Matrices
  - Write a `Primary` interactive story plus focused stories for `Loading`, `Error`, `Empty`, and `LongContentOverflow`.
  - Use `args` and `render` functions cleanly without duplicating boilerplate across variants.

### Step 3: Add Deterministic Interaction `play` Functions
  - Use `within(canvasElement)`, `userEvent`, and `expect` from `@storybook/test` to open menus, fill inputs, submit forms, and assert DOM/ARIA changes.
  - Mock async network dependencies with `msw-storybook-addon` or `fn()` spies.

### Step 4: Enforce Accessibility Checks in Stories
  - Enable `@storybook/addon-a11y` and verify zero WCAG violations across all component states, including open portals/modals.
  - Configure `parameters.a11y` only for documented, intentional exceptions if any exist.

### Step 5: Verify Static Build and CI Test Execution
  - Run `storybook build` to confirm zero bundling errors and run `@storybook/test-runner` (or Vitest Storybook plugin) against the built stories.
  - Confirm visual snapshots are free of animation/timer flakiness.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Determinism Rule: stories must never depend on `Date.now()`, `Math.random()`, or live external APIs without mocking.
- State Coverage Rule: every interactive component requires at least Default, Disabled/Loading, Error, and Keyboard/Interaction (`play`) stories.
- A11y Zero-Violation Gate: CI story tests should fail on new `serious` or `critical` axe-core violations.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Leaving CSS animations running during visual snapshot capture, causing random 1px diff flakes.
- [!] Forgetting to mock Next.js `AppRouterContext` or `useRouter` in stories, crashing components that use navigation hooks.
- [!] Writing stories that only show the happy path while hiding error banners, validation states, and text truncation.

### Verification Checklist
- [ ] Configured `.storybook/main.ts` and `.storybook/preview.ts` with theme/RTL toolbars.
- [ ] CSF 3.0 `*.stories.tsx` files covering variants, edge cases, and `autodocs`.
- [ ] Automated `play` interaction tests and `@storybook/addon-a11y` verification.
- [ ] Passing `storybook build` and headless story test run.
