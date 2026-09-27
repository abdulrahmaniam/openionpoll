# OpinionPoll Design System

## Direction

**Editorial research brief.** Put the question and the response signal at the center of the experience. Use a clear reading grid, precise type hierarchy, restrained surfaces, and green only where it communicates brand, selection, or progress. The interface should feel calm enough for workplace use and direct enough to learn in one glance.

The marketing page avoids the category's centered-gradient-hero-and-feature-card routine. It introduces the organizational job with a left-aligned statement and a believable, explicitly illustrative poll preview. The product app carries the same typography, brand mark, accent, and control language while increasing information density for work.

## Product Truth

OpinionPoll serves companies and organizations around the world. It is free to use for now. Product copy says “poll” or “opinion poll.” Keep confirmed behavior and avoid unsupported customer, security, performance, or AI availability claims. See `PRODUCT.md`.

## Palette

Green remains the brand signature while neutral surfaces provide the primary reading environment. Do not put pale text on pale surfaces, apply hard-coded white text to semantic surfaces, or depend on color alone for state.

### Light

- Page: `#F6F8F6`
- Surface: `#FFFFFF`
- Subtle surface: `#EEF3EF`
- Primary text: `#17241B`
- Secondary text: `#526157`
- Border: `#DCE5DE`
- Brand: `#256F4A`
- Brand strong: `#1C5D3D`
- Brand soft: `#E6F1E9`

### Dark

- Page: `#111713`
- Surface: `#19211B`
- Subtle surface: `#222C24`
- Primary text: `#F0F4EF`
- Secondary text: `#B3BEB5`
- Border: `#344239`
- Brand: `#83CFA0`
- Brand strong: `#A5E0BA`
- Brand soft: `#20392A`

Each theme defines an explicit on-brand foreground. Inverse calls to action use a fixed dark panel and a fixed light button with dark text, independent of theme tokens.

## Type and layout

- Use the existing self-hosted Inter family for a compact, familiar interface; remove the global monospace font unless a specific value benefits from it.
- Body copy is at least 16px, muted text remains legible, and headings use balanced wrapping.
- Marketing content is left-aligned in a stable max-width grid. Avoid unnecessary cards, decoration, and motion.
- Workspace pages optimize for scanning and repeated use. Use one shared shell, consistent 44px controls, status labels, row dividers, and a clear active-navigation state.
- Poll editing gives the question title, question type, required state, options, and deletion action a consistent hierarchy.
- Public polls keep the brand lockup, poll title, progress, questions, and submit action in one responsive reading column.

## Components and states

- Use one shared OpinionPoll mark and wordmark in public navigation, account pages, workspace navigation, public polls, and browser icons.
- Buttons use primary, secondary, quiet, and destructive variants. Foreground and background pairs are defined together.
- Inputs have persistent labels, visible focus, clear invalid states, and legible placeholders.
- Status is represented with text and a shape or tone; never color alone.
- Every async state has a visible loading, success, or recovery message.
- Respect reduced motion. Prefer direct content visibility over full-screen transition loaders.

## Accessibility and performance

- Meet WCAG AA text contrast; maintain keyboard operation and visible focus on every surface.
- Honor browser zoom, touch targets, safe areas, and narrow-screen layouts.
- Keep the shared logo asset small and cacheable. Avoid unnecessary runtime fonts, heavy animation, layout shifts, or blocking public content on account-session checks.
