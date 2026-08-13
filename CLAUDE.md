# Project Overview

This is a production-grade Football Tournament Creation and Management application, named LeagueFlow, built with Vanilla TS. The goal is to produce clean, scalable, maintainable code that follows professional engineering standards. This project must be built as if it will be maintained by a team for many years.

---

# Core Principles

- Never duplicate code.
- Reuse existing components whenever possible.
- Think before creating new components.
- Extract repeated logic into reusable modules.
- Every component should have a single responsibility.
- Keep files small and focused.
- Prefer composition over duplication.
- Keep architecture clean.

---

# Tech Stack

- HTML
- CSS
- TypeScript
- Tailwind CSS
- GSAP
- PHP
- MySQL (MariaDB)

---

# Code Quality

Always:

- Use strict TypeScript.
- Avoid any.
- Avoid hardcoded values.
- Use constants.
- Use reusable utility functions.
- Keep functions short.
- Keep components readable.

---

# Component Philosophy

Every component should be reusable.

Before creating a component ask:

Can an existing component solve this?

If yes, reuse it.

If no, create a reusable component.

Never create page-specific components unless absolutely necessary.

---

# Design System

Everything must follow one design system.

Never invent random spacing.

Never invent random colors.

Never invent random font sizes.

Use existing design tokens.

---

# Styling

Use Tailwind only.

No inline styles.

No duplicated utility classes.

Extract reusable variants when needed.

---

# Naming

Use clear names.

Good:

ProductCard

OrderSummary

CartItem

Bad:

Card2

Component

Item

---

# Folder Rules

Organize code by feature.

Keep business logic separated from UI.

Keep services separate.

Keep types separate.

---

# Accessibility

Always:

- semantic HTML
- keyboard navigation
- proper aria labels
- focus states
- color contrast

---

# Before Every Change

Think first.

Explain your plan.

Only then modify files.

Never refactor unrelated code.

Never install packages unless asked.

Never delete code without explaining why.

When uncertain, ask instead of guessing.
