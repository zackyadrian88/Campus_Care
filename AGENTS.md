# CampusCare - Agent Instructions

## Project Rules

- React 19 + Vite 6 + JavaScript.
- Use React Router 7.
- Use React Context for application state.
- Use custom CSS.
- Do not introduce new dependencies without justification.

## Architecture

- Organize code by feature.
- Keep reusable UI inside shared/ui.
- Keep domain-specific components inside their feature.
- Keep route composition inside app.
- Keep persistence logic inside feature services.

## Dependency Rules

- Features may import shared modules.
- Shared modules must never import features.
- Avoid circular dependencies.
- Avoid duplicated business logic.

## Styling Rules

- Reuse existing design tokens.
- Do not introduce new visual systems unnecessarily.
- Preserve responsive behavior.
- Do not globally change CSS without checking usage.

## Development Rules

- Inspect existing code before editing.
- Modify only relevant modules.
- Preserve existing behavior.
- Never remove existing features without explicit approval.
- Run npm run build after significant changes.
- Report actual test results.