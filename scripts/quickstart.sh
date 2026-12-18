#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="017"
SKILL_SLUG="web-storybook-visual-documentation"
REPO_URL="https://github.com/vbc-official/web-storybook-visual-documentation.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Storybook & Framework Version" "Storybook version (e.g., 8.x), renderer (`@storybook/react-vite`, `nextjs`, `vue3-vite`), and styling setup."
  printf '  - %s: %s\n' "Target Components" "Components to document, including complex stateful widgets (dialogs, comboboxes, forms, tables)."
  printf '  - %s: %s\n' "Global Decorators" "Required theme providers, i18n/RTL wrappers, router mocks, or MSW API handlers."
  printf '  - %s: %s\n' "Testing & CI Goals" "Whether `play` interaction tests, `addon-a11y` assertions, or visual snapshots run in CI."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Configured `.storybook/main.ts` and `.storybook/preview.ts` with theme/RTL toolbars."
  printf '%s\n' "2. [ ] CSF 3.0 `*.stories.tsx` files covering variants, edge cases, and `autodocs`."
  printf '%s\n' "3. [ ] Automated `play` interaction tests and `@storybook/addon-a11y` verification."
  printf '%s\n' "4. [ ] Passing `storybook build` and headless story test run."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
