# Project Echo — Design System

Inspired by **Linear**, **Stripe**, and **Notion**: crisp white surfaces, restrained blue accents, subtle 1px borders, high information density without visual clutter.

## 1. Color Palette (Light-First)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FFFFFF` | Primary page background |
| `--bg-subtle` | `#F8FAFC` | Sidebar, secondary panels, table headers |
| `--bg-hover` | `#F1F5F9` | Row/item hover states |
| `--border-default` | `#E2E8F0` | 1px hairlines, cards, dividers |
| `--border-strong` | `#CBD5E1` | Focused inputs, active dividers |
| `--text-primary` | `#0F172A` | Headings, primary copy |
| `--text-secondary` | `#475569` | Labels, metadata, descriptions |
| `--text-muted` | `#94A3B8` | Placeholders, timestamps |
| `--accent-primary` | `#2563EB` | Primary actions, active nav, links |
| `--accent-soft` | `#EFF6FF` | Active pills, subtle highlight backgrounds |
| `--status-success` | `#16A34A` | Indexed / resolved / positive signals |
| `--status-warning` | `#D97706` | Medium severity / drift |
| `--status-danger` | `#DC2626` | Critical risk / failed ingestion |

## 2. Typography
- **Font Family**: `Inter`, system-ui, -apple-system, sans-serif (`JetBrains Mono` for IDs, hashes, API excerpts).
- **Scale**:
  - Page Title: `20px` (`1.25rem`), `600`, tracking `-0.02em`
  - Section Title: `15px` (`0.9375rem`), `600`
  - Body: `14px` (`0.875rem`), `400`, line-height `1.5`
  - Meta / Badge / Table Header: `12px` (`0.75rem`), `500`

## 3. Layout, Borders & Spacing
- **Spacing Scale**: `4px` base unit (`4, 8, 12, 16, 24, 32`).
- **Radius**: `6px` inputs/buttons, `8px` cards/panels, `9999px` status pills.
- **Elevation**: Prefer `1px solid #E2E8F0` borders over drop shadows; use `0 1px 2px rgba(15, 23, 42, 0.04)` only for popovers/modals.
- **App Shell**: Fixed `240px` left navigation rail (`#F8FAFC`, right border `#E2E8F0`), `56px` top context bar, fluid max-width `1280px` content area.

## 4. Component & Visualization Rules
- **UI Primitives**: `shadcn/ui` + Tailwind CSS + `lucide-react` (`16px` stroke `1.75` icons).
- **Charts (`Recharts`)**: Clean gridlines (`#F1F5F9`), muted slate axes, primary `#2563EB` + neutral slate series; avoid heavy gradients or 3D pie charts.
- **Three.js Usage**: Strictly limited to the **Organisational Echo Topology** view where 3D spatial clustering clarifies cross-team semantic echoes; use clean white/slate canvas, subtle node halos, and `1px` edge lines matching the system palette.
