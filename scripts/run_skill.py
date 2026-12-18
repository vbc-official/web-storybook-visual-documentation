#!/usr/bin/env python3
"""Python runner and input validator for web-storybook-visual-documentation."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
