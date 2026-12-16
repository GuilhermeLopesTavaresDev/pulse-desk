# PulseDesk — Design System & Engineering Rules

## Aesthetic Direction: Operational Command Center (Dark-Mode)

Inspired by **Linear** and **Zendesk Pro**, PulseDesk is a high-density, low-noise operations workbench engineered for SRE, Infrastructure, and Tier-2/3 Support teams managing strict SLA commitments.

### Color Palette (Locked)

| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#0B0E14` | Primary application canvas |
| `--bg-sidebar` | `#0D1119` | Compact navigation rail |
| `--bg-panel` | `#111622` | Elevated cards, inspector panes, drawers |
| `--bg-subsurface` | `#161C2C` | Interactive rows, inputs, secondary controls |
| `--border-hairline` | `#1E2638` | Default 1px structural dividers |
| `--border-strong` | `#2A354D` | Focused borders, active row outlines |
| `--text-primary` | `#F1F5F9` | Headings, ticket titles, primary metrics |
| `--text-secondary` | `#94A3B8` | Metadata, descriptions, labels |
| `--text-muted` | `#64748B` | Timestamps, secondary hints, inactive states |
| `--accent-cobalt` | `#3B82F6` | Primary actions, active focus ring, current state |
| `--sla-ok` | `#10B981` | On-Track SLA (Emerald) |
| `--sla-risk` | `#F59E0B` | At-Risk SLA (Amber) |
| `--sla-breached` | `#EF4444` | Breached SLA (Crimson) |

### Typography

- **UI Sans:** `Inter` (400, 500, 600, 700) for all interface labels, descriptions, and headings.
- **Technical Mono:** `JetBrains Mono` (400, 500) with `tabular-nums` for ticket protocols (`PD-2026-0001`), SLA countdowns, percentages, queue slugs, and audit JSON payloads.

### Layout & Interaction Principles

1. **Hairline Architecture:** Use crisp `1px solid` hairline borders (`#1E2638` / `#2A354D`) and subtle surface luminance steps instead of heavy shadows.
2. **Master-Detail Workbench:** Ticket triage uses a Linear-style split view — dense scannable queue on the left, full state-machine inspector & timeline on the right.
3. **Keyboard-First Navigation:** Global `⌘K` / `Ctrl+K` Command Bar jumps directly to any ticket by protocol/title or switches operational views.
4. **Slide-Over Drawers:** Creation workflows (New Ticket, New Queue) open in right-hand slide-over drawers so operators never lose context.
5. **Modular Codebase:** Keep every component, hook, and view focused and under **250 lines** with strict TypeScript and cyclomatic complexity `<= 14`.

### Explicitly Banned

- Purple, violet, or pink gradients anywhere in the UI.
- Neon glow box-shadows (`box-shadow: 0 0 20px ...`) or glassmorphism blur gimmicks.
- Cluttered multi-chart dashboards or decorative vanity widgets.
- Monolithic `>250`-line React files or untyped `any` escapes.
- Generic placeholder clichés ("Lorem ipsum", "Dashboard Overview", fake vanity metrics).
