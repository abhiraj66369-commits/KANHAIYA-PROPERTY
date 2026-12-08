# KANHAIYA Design System

The visual direction is already established by the approved screenshots (Bihar govt-enterprise portal, blue/white system). This doc locks those into reusable tokens rather than inventing a new aesthetic — the brief pins this down, so token extraction over creative reinvention.

## Color

| Token | Hex | Usage |
|---|---|---|
| `primary-600` | `#2563EB` | Primary buttons, active nav, links |
| `primary-700` | `#1D4ED8` | Hover/pressed states |
| `primary-50` | `#EFF6FF` | Selected tab background, subtle highlight |
| `ink-900` | `#0F172A` | Footer background, headings |
| `ink-600` | `#475569` | Body text |
| `surface-50` | `#F8FAFC` | Page background |
| `surface-0` | `#FFFFFF` | Card background |
| `border-200` | `#E2E8F0` | Card/input borders |
| `success-600` | `#16A34A` | Approved / verified |
| `warning-600` | `#D97706` | Pending |
| `danger-600` | `#DC2626` | Rejected / reject action |
| `info-600` | `#2563EB` | Under review |

## Typography

- **Display / headings**: Inter (600–700 weight) — clean, high-legibility, standard for government-enterprise trust signals
- **Body**: Inter (400–500 weight)
- **Data / tabular** (tables, IDs, amounts): Inter with `tabular-nums` for aligned columns (Property IDs, amounts, dates in admin tables)
- Scale: `text-xs` (12px) captions → `text-4xl` (36px) hero headline, 1.25 modular step between

## Layout

- Container max-width `1280px`, page gutter `24px` (`16px` on mobile)
- Cards: `rounded-2xl`, `shadow-sm` (soft, not heavy), `border border-border-200`
- Sidebar (admin): fixed `280px`, collapsible on tablet/mobile
- Spacing scale: 4px base unit, standard Tailwind scale (no custom overrides needed)

## Signature element

The **status-dot activity feed row** (colored dot + title + timestamp/IP + monospace request ID) is the one component reused across Audit Logs, AI Chat Logs, and Land Records Management — it's the visual signature of the admin panel's transparency-first design language, and every new log-style feature should reuse it rather than inventing a new list style.

## Motion

- Page transitions: 150ms ease-out fade/slide, respects `prefers-reduced-motion`
- Table row hover: 100ms background fade
- Stepper progress: 300ms width transition on the connecting line
- No decorative/ambient animation — this is a trust-first government utility, not a marketing site
