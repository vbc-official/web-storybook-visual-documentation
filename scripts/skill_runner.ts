import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "017",
  "slug": "web-storybook-visual-documentation",
  "title": "Storybook Component Catalogs and Interaction Stories",
  "description": "Builds comprehensive Storybook 8+ component documentation with CSF 3.0 stories, interactive `play` function tests, accessibility addon checks, and dark/RTL/viewport decorators.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Storybook & Framework Version",
      "detail": "Storybook version (e.g., 8.x), renderer (`@storybook/react-vite`, `nextjs`, `vue3-vite`), and styling setup."
    },
    {
      "field": "Target Components",
      "detail": "Components to document, including complex stateful widgets (dialogs, comboboxes, forms, tables)."
    },
    {
      "field": "Global Decorators",
      "detail": "Required theme providers, i18n/RTL wrappers, router mocks, or MSW API handlers."
    },
    {
      "field": "Testing & CI Goals",
      "detail": "Whether `play` interaction tests, `addon-a11y` assertions, or visual snapshots run in CI."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure Preview Decorators and Global Toolbars",
      "actions": [
        "Set up `.storybook/preview.ts` with global CSS imports, theme switcher (`light`/`dark`), locale/RTL direction toolbar, and viewport presets.",
        "Configure `tags: ['autodocs']` and clean `argTypes` controls for interactive documentation."
      ]
    },
    {
      "stepTitle": "Author CSF 3.0 Stories Across Variant Matrices",
      "actions": [
        "Write a `Primary` interactive story plus focused stories for `Loading`, `Error`, `Empty`, and `LongContentOverflow`.",
        "Use `args` and `render` functions cleanly without duplicating boilerplate across variants."
      ]
    },
    {
      "stepTitle": "Add Deterministic Interaction `play` Functions",
      "actions": [
        "Use `within(canvasElement)`, `userEvent`, and `expect` from `@storybook/test` to open menus, fill inputs, submit forms, and assert DOM/ARIA changes.",
        "Mock async network dependencies with `msw-storybook-addon` or `fn()` spies."
      ]
    },
    {
      "stepTitle": "Enforce Accessibility Checks in Stories",
      "actions": [
        "Enable `@storybook/addon-a11y` and verify zero WCAG violations across all component states, including open portals/modals.",
        "Configure `parameters.a11y` only for documented, intentional exceptions if any exist."
      ]
    },
    {
      "stepTitle": "Verify Static Build and CI Test Execution",
      "actions": [
        "Run `storybook build` to confirm zero bundling errors and run `@storybook/test-runner` (or Vitest Storybook plugin) against the built stories.",
        "Confirm visual snapshots are free of animation/timer flakiness."
      ]
    }
  ],
  "rules": [
    "Determinism Rule: stories must never depend on `Date.now()`, `Math.random()`, or live external APIs without mocking.",
    "State Coverage Rule: every interactive component requires at least Default, Disabled/Loading, Error, and Keyboard/Interaction (`play`) stories.",
    "A11y Zero-Violation Gate: CI story tests should fail on new `serious` or `critical` axe-core violations."
  ],
  "pitfalls": [
    "Leaving CSS animations running during visual snapshot capture, causing random 1px diff flakes.",
    "Forgetting to mock Next.js `AppRouterContext` or `useRouter` in stories, crashing components that use navigation hooks.",
    "Writing stories that only show the happy path while hiding error banners, validation states, and text truncation."
  ],
  "checklist": [
    "Configured `.storybook/main.ts` and `.storybook/preview.ts` with theme/RTL toolbars.",
    "CSF 3.0 `*.stories.tsx` files covering variants, edge cases, and `autodocs`.",
    "Automated `play` interaction tests and `@storybook/addon-a11y` verification.",
    "Passing `storybook build` and headless story test run."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
