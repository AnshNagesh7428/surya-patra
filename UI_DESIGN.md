# Surya-Patra — UI Design Specification

A complete reference of the visual system, design tokens, layout wireframes, components, responsive rules, and print styling used in **Surya-Patra — Free Vedic Kundali Website**.

---

## 1. Aesthetic Direction

- **Style:** Minimal, full-bleed **cosmic glassmorphism** inspired by warm obsidian astronomy instruments and classical parchment manuscripts.
- **Default Theme:** Dark Obsidian (`data-theme="dark"`).
- **Alternate Theme:** Light Parchment (`data-theme="light"`), toggled via the Sun/Moon icon.
- **Core Principles:**
  - Unobstructed space around the central **3D Cosmic Constellation** (`100vw × 100vh`) in Studio mode.
  - Translucent frosted-glass HUD panels (`backdrop-filter: blur(18px)`) with hairline borders instead of heavy opaque boxes.
  - Calm editorial typography pairing clean geometric sans (`Inter`) for data/UI with classical serif (`Source Serif 4`) for headings and Jyotisha readings.
  - High-contrast **forced light-mode A4 portrait** layout exclusively for PDF printing.
  - Zero ad banners, flashing status badges, or decorative clutter.

---

## 2. Color System & Design Tokens

Defined in `src/index.css` via CSS custom properties scoped to `[data-theme="dark"]` and `[data-theme="light"]`.

### 2.1 Surfaces, Borders & Text

| Token | Dark Obsidian (Default) | Light Parchment | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#090807` | `#eceae5` | Outer vignette edge & page background |
| `--bg-center` | `#0d0c0b` | `#f5f4f1` | Center radial backdrop tone |
| `--bg-glow` | `rgba(227, 164, 75, 0.085)` | `rgba(154, 90, 12, 0.065)` | Subtle warm amber radial center glow |
| `--surface-glass` | `rgba(19, 18, 16, 0.78)` | `rgba(251, 250, 248, 0.84)` | Standard HUD pills, dock, hero form card |
| `--surface-glass-strong` | `rgba(19, 18, 16, 0.90)` | `rgba(251, 250, 248, 0.94)` | Section sheets, dropdowns, node inspector, sticky header |
| `--surface-elevated` | `rgba(31, 29, 25, 0.72)` | `rgba(240, 237, 231, 0.82)` | Inner cards, inputs, segmented controls, secondary buttons |
| `--surface-hover` | `rgba(237, 234, 228, 0.08)` | `rgba(27, 26, 23, 0.06)` | Row and menu item hover fills |
| `--border-hairline` | `rgba(237, 234, 228, 0.11)` | `rgba(27, 26, 23, 0.12)` | Default card/divider borders |
| `--border-strong` | `rgba(237, 234, 228, 0.22)` | `rgba(27, 26, 23, 0.24)` | Active/emphasized borders, table header rules |
| `--text-primary` | `#edeae4` | `#1b1a17` | Headings, body emphasis, primary values |
| `--text-secondary` | `#b5afa5` | `#4e4941` | Descriptions, table cells, secondary labels |
| `--text-muted` | `#837d73` | `#767066` | Captions, metadata, placeholders |
| `--accent` | `#e3a44b` | `#9a5a0c` | Primary CTAs, active tabs, Lagna highlights |
| `--accent-soft` | `rgba(227, 164, 75, 0.16)` | `rgba(154, 90, 12, 0.12)` | Selected row/menu item background |
| `--accent-ink` | `#120f0a` | `#fbfaf8` | Text placed directly on `--accent` buttons |

### 2.2 Semantic Node & Astrology Palette

| Token / Category | Dark Obsidian | Light Parchment | Meaning |
| :--- | :--- | :--- | :--- |
| `--node-bhava` | `#e3a44b` (Warm Gold) | `#9a5a0c` (Deep Bronze) | 12 Bhāvas (Houses) & Lagna |
| `--node-graha` | `#4ea1ff` (Sky Blue) | `#1a5ea8` (Cobalt) | 9 Grahas (Planets) & strength bars |
| `--node-yoga` | `#22b57e` (Emerald) | `#117852` (Forest) | Yogas, exalted dignity, live transits (`T:`), sync status |
| `--node-dosha` | `#e06133` (Burnt Orange) | `#a83e18` (Rust) | Doshas, debilitation, caution windows |
| `--node-domain` | `#9b8ff2` (Soft Violet) | `#5a4cb0` (Indigo) | Purushartha life domains |
| `--node-event` | `#f4f1eb` (Warm Off-White) | `#2c2924` (Charcoal) | Vimshottari Dasha life event nodes |

### 2.3 Vector Chart (SVG) Tokens

| Token | Dark Obsidian | Light Parchment | Forced Print Light |
| :--- | :--- | :--- | :--- |
| `--chart-line` | `rgba(237, 234, 228, 0.28)` | `rgba(27, 26, 23, 0.28)` | `#4b4338` |
| `--chart-line-strong` | `rgba(227, 164, 75, 0.55)` | `rgba(154, 90, 12, 0.65)` | `#9a5a0c` |
| `--chart-fill` | `rgba(19, 18, 16, 0.55)` | `rgba(251, 250, 248, 0.72)` | `#fbfaf8` |

### 2.4 Elevation & Backdrop

- **Backdrop Gradient (`.cosmic-backdrop`):**
  `radial-gradient(circle at 50% 44%, var(--bg-glow) 0%, var(--bg-center) 38%, var(--bg-base) 100%)`
- **Glass Shadow (`--shadow-glass`):**
  - Dark: `0 18px 48px rgba(0, 0, 0, 0.45)`
  - Light: `0 12px 32px rgba(27, 26, 23, 0.09)`
- **Software WebGL Fallback:** When `html[data-software-gl="true"]`, `backdrop-filter` is disabled and panels fall back to `--surface-glass-strong` for smooth rendering.

---

## 3. Typography

Loaded from Google Fonts in `index.html`:

- **UI / Sans (`Inter`):** weights `400`, `500`, `600`, `700`
  Fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Editorial / Classical Serif (`Source Serif 4`):** weights `400`, `500`, `600` (regular & italic)
  Fallback: `Georgia, "Times New Roman", serif`
- **Numeric Precision:** `.tabular-nums` (`font-variant-numeric: tabular-nums`) applied to all longitudes, DMS coordinates, birth dates/times, bindu totals, Dasha dates, and compatibility scores.

### Type Scale

| Role | Font Family | Size / Weight | Tracking / Leading |
| :--- | :--- | :--- | :--- |
| Website Hero H1 | Source Serif 4 | `clamp(2.25rem, 4.4vw, 3.9rem)` / `500` | `tracking-tight`, `leading-[1.08]`, `text-wrap: balance` |
| Section Sheet Title | Source Serif 4 | `24px` (`text-2xl`) / `500` | Normal |
| Website Section H2 | Source Serif 4 | `24px–36px` / `500` | Normal |
| Card / Node Heading | Source Serif 4 | `18px–20px` (`text-lg` / `text-xl`) / `500` | Normal |
| Body Copy | Inter | `14px–16px` / `400` | `leading-relaxed` |
| Classical Readings | Source Serif 4 | `12px–14px` / `400` (italic notes) | `leading-relaxed` |
| Controls / Buttons | Inter | `12px–14px` / `500–600` | `whitespace-nowrap` |
| Captions / Metadata | Inter | `11px` / `400–500` | Default |
| SVG Chart Labels | Inter | `8.5px–15px` / `500–700` | Centered, crisp vector |

---

## 4. Shape, Spacing & Z-Index Scale

- **Border Radius:**
  - Buttons, badges, segmented toggles, top bar brand pill, header actions: **`9999px` (pill)**
  - Floating panels, section sheets, Hero form card, dropdown popovers, inner feature cards: **`16px` (`rounded-2xl`)**
  - Inputs, dropdown items, Dasha sub-cards: **`12px` (`rounded-xl`)** or **`8px` (`rounded-lg`)**
  - Printable A4 sheet: **`6px` (`rounded-md`)** on screen, square on paper
- **Container Widths:**
  - Website landing: `max-w-6xl` (`1152px`), horizontal padding `px-6`
  - Studio section sheet: `max-w-6xl`, inset `top-20 bottom-28 inset-x-4`
  - Bottom control dock: `w-[min(940px,95vw)]`
  - Printable A4 sheet: `max-w-[210mm]`, print margin `12mm`
- **Z-Index Layering:**
  - `0` — Full-bleed 3D WebGL Canvas (`CosmosCanvas`)
  - `25` — Collapsible Studio Section Sheet (`<main>`)
  - `30` — Node Inspector Card (`<aside>`), Collapsible Bottom Dock, Sticky Website Header
  - `40` — Floating Studio Top Bar (`<header>`) — elevated so dropdowns never sit behind overlays
  - `50` — Chart Switcher Dropdown Popover (`role="menu"`) & Modal Drawers (`BirthDetailsDrawer`)

---

## 5. Layout Architecture & Wireframes

The application operates in **three distinct visual modes**: Website Landing, Interactive 3D Studio (`#studio`), and Printable A4 PDF.

### 5.1 Public Website Landing (`src/components/WebsiteLanding.tsx`)

Scrollable single-page layout with a sticky 3-zone header:

```
┌──────────────────────────────────────────────────────────────────────┐
│ [Surya-Patra]            Features  Reports  Methodology  Privacy  [Open Studio] │
├──────────────────────────────────────────────────────────────────────┤
│  HERO (12-col grid: 7 left / 5 right)                                │
│  ┌────────────────────────────────────┐  ┌────────────────────────┐  │
│  │ Free Vedic Kundali · Offline-Ready │  │ Live Preview · D1      │  │
│  │ Generate your Vedic Kundali        │  │ [North | South]        │  │
│  │ in seconds.                        │  │   ┌────────────────┐   │  │
│  │ ┌────────────────────────────────┐ │  │   │  SVG Kundali   │   │  │
│  │ │ Name           | Birth City    │ │  │   │  Chart (330px) │   │  │
│  │ │ Date of Birth  | Time of Birth │ │  │   └────────────────┘   │  │
│  │ │ (Generate ->)  [Custom City]   │ │  │ Lagna · Nakshatra      │  │
│  │ └────────────────────────────────┘ │  └────────────────────────┘  │
│  │ 16 Shodashavarga · Ashtakavarga · Transits · Gun Milan · Sign in  │
│  └────────────────────────────────────┘                              │
├──────────────────────────────────────────────────────────────────────┤
│  FEATURES (3-col desktop / 2-col tablet / 1-col mobile)              │
│  [3D Cosmos]       [16 Vargas]            [Ashtakavarga & Transits]  │
│  [Gun Milan]       [Vimshottari/Panchang] [Printable A4 Reports]     │
├──────────────────────────────────────────────────────────────────────┤
│  REPORTS & 16-VARGA GRID (5 left copy / 7 right 4×4 D1–D60 cards)    │
├──────────────────────────────────────────────────────────────────────┤
│  METHODOLOGY & PRIVACY POLICY (2-col balanced split)                 │
├──────────────────────────────────────────────────────────────────────┤
│  FOOTER: Brand · Links                     [Theme Toggle]  © Year    │
└──────────────────────────────────────────────────────────────────────┘
```

### 5.2 Interactive 3D Studio (`#studio`, `src/App.tsx`)

Full-viewport `100vw × 100vh` workspace with floating glass HUD over the Three.js constellation:

```
┌──────────────────────────────────────────────────────────────────────┐
│ ┌─────────────────────────┐             ┌───────────────┐ ┌──┐ ┌──┐  │
│ │ Surya-Patra | Lagna...  │             │ ▾ Active Name │ │↺ │ │☀ │  │
│ └─────────────────────────┘             └───────┬───────┘ └──┘ └──┘  │
│                                         ┌───────┴───────────────┐    │
│                                         │ Switch User Chart (N) │    │
│      (100vw × 100vh 3D Cosmic           │ [Search saved...]     │    │
│         Constellation Canvas)           │ • Chart A          ✓  │    │
│                                         │ • Chart B             │    │
│                                         │ ───────────────────── │    │
│                                         │ Edit Current Details  │    │
│                                         │ + New Kundali Chart   │    │
│                                         │ Manage All Charts     │    │
│                                         └───────────────────────┘    │
│                                         ┌───────────────────────┐    │
│                                         │ Node Inspector (when  │    │
│                                         │ a 3D node is clicked) │    │
│                                         └───────────────────────┘    │
│                     [ ⌄ Hide Controls ]                              │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ (● Bhāvas) (● Grahas) (● Yogas) (● Doshas) (● Domains) (● Events)│ │
│ │ Overview Planets Bhava Panchang Vargas Dasha Yogas Ashtakavarga… │ │
│ └──────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```

- When a **section tab** is selected from the bottom dock, a frosted-glass sheet (`glass-panel-strong rounded-2xl`) slides over the canvas leaving the top bar and bottom dock accessible, with a **`× 3D Cosmos`** button in the top-right corner.
- **12 Studio Sections:** Overview, Planets, Bhava, Panchang, Vargas, Dasha, Yogas, Ashtakavarga, Transits, Matching, Reports, Settings.

### 5.3 Printable A4 Report (`src/components/PrintableA4Report.tsx`)

- Forced pure white background (`#ffffff`), dark ink (`#1b1a17`), subtle warm rules (`#c9bfa9` / `#e5dfd4`), bronze accents (`#9a5a0c`).
- Screen preview wrapped in `.a4-sheet` (`max-w-[210mm]`), accompanied by section toggle checkboxes, `North Indian | South Indian` toggle, divisional chart selector, and `Print / Save PDF` action.
- Print CSS hides the entire web/studio chrome via `.no-print` and displays only `.print-only-root`.

---

## 6. Key Component Specifications

### 6.1 Chart Switcher Popover (Studio Top Bar)
- Trigger: Pill button (`rounded-full`, `max-w-[225px]`, User icon + truncated name + rotating chevron).
- Popover: `w-[min(310px,calc(100vw-2rem))]`, `rounded-2xl`, `z-50`, `max-h-[260px]` scrollable chart list.
- Shows chart name, `YYYY-MM-DD · HH:mm · City`, active checkmark, search input when `> 3` saved charts, empty-state hint when only `1` chart exists, plus `Edit Current Details`, `New Kundali Chart`, and `Manage All Charts`.

### 6.2 Vedic Chart SVG Renderers (`400 × 400` ViewBox)
- **North Indian Diamond (`NorthIndianChart.tsx`):** Fixed house positions (House 1 top center, counter-clockwise). Shows Rashi numbers, Graha abbreviations (with `(R)` for retrograde), subtle center watermark (`key` + Sanskrit Lagna), and optional emerald `T: ...` live transit badges. Interactive hover tint on house polygons.
- **South Indian Square (`SouthIndianChart.tsx`):** Fixed 4×4 Rashi grid (clockwise starting Pisces top-left). Double diagonal corner slashes mark the Ascendant sign. Center 2×2 displays `key · title`, Sanskrit name, and Lagna. Supports optional `T: ...` Gochar overlays.
- Both wrap inside the unified **`KundaliChart`** component controlled by `style: 'north' | 'south'`.

### 6.3 Tables & Data Visuals
- Compact hairline horizontal borders (`border-b border-[var(--border-hairline)]`), zero heavy vertical cell lines.
- Horizontal scroll wrapped in `.overflow-x-auto.subtle-scroll` for narrow screens.
- Strength bars: `h-1.5` or `h-2` pill tracks (`bg-[var(--surface-elevated)]`) with solid `--node-graha` fills.
- Ashtakavarga matrix: clean color-weighted bindu cells with total column (`337` Sarvashtakavarga bindus).

### 6.4 Form Controls & Drawers
- Inputs & selects: `rounded-xl`, `border-[var(--border-hairline)]`, `bg-[var(--surface-elevated)]`, focus border transitions to `--accent` (no loud default blue outline).
- Primary CTA: solid `--accent` background with `--accent-ink` text, `rounded-full`.
- Segmented toggles (Theme, North/South, Filter): rounded pill container with `--surface-elevated` track and `--accent` active thumb.
- `BirthDetailsDrawer`: Right/centered modal overlay supporting offline city search, online Nominatim geocoding, manual lat/lon/UTC offset, `True/Mean` node mode, and Save vs Save as New.

---

## 7. Responsive & Mobile-First Behavior

- **Phone Default (`< 768px`):** Opening Studio automatically lands on the **2D `overview` chart** rather than WebGL 3D so charts are instantly crisp and readable. Users can tap **`3D Cosmos`** anytime.
- **Bottom Navigation Dock:** Switches to `justify-start` with horizontal momentum scrolling (`overflow-x-auto`) and taller touch padding (`py-2`) on phones.
- **Header Condensation:** Secondary Lagna/Nakshatra tagline hides below `md:` (`768px`); website nav links hide cleanly below `md:`.
- **Grids:**
  - Website Hero: `1 col` stacked → `12 col` (`7/5`) on `lg:`
  - Features: `1 col` → `2 col` (`md:`) → `3 col` (`lg:`)
  - 16-Varga Grid: `1 col` → `2 col` (`sm:`) → `4 col` (`lg:`)
  - Studio Overview / Transits / Single Varga: `1 col` → `12 col` (`5/7`) on `lg:`

---

## 8. Accessibility, Motion & Shortcuts

- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses all animations/transitions to `0.01ms`.
- **Keyboard Shortcuts (Studio):**
  - `Esc` closes overlays in priority order: Profile Switcher → Birth Details Drawer → Active Section Sheet → Selected 3D Node.
  - `H` toggles visibility of the bottom control dock when inspecting the 3D cosmos.
- **Semantics & ARIA:** Interactive `<svg>` charts carry `role="img"` and descriptive `aria-label`; switcher popover implements `role="menu"` / `menuitemradio` / `aria-checked`; `<header>`, `<nav>`, `<main>`, `<aside>`, and `<footer>` landmarks are clearly labeled.
- **PWA Assets (`public/`):** `icon.svg`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`, and `favicon.ico`.

---

## 9. Source File Map (UI Layer)

| File | Responsibility |
| :--- | :--- |
| `src/index.css` | Theme tokens, glass panels, backdrop gradient, scrollbars, A4 print CSS |
| `index.html` | Fonts (`Inter`, `Source Serif 4`), SEO/OpenGraph tags, initial `data-theme="dark"` |
| `src/components/WebsiteLanding.tsx` | Public website landing page & inline Birth Details form |
| `src/App.tsx` | Studio shell, floating header, chart switcher popover, dock, node inspector |
| `src/components/CosmosCanvas.tsx` | Interactive Three.js 3D cosmic constellation |
| `src/components/NorthIndianChart.tsx` | North Indian Diamond SVG renderer (+ transit badges) |
| `src/components/SouthIndianChart.tsx` | South Indian Square SVG renderer + `KundaliChart` wrapper |
| `src/components/SectionViews.tsx` | Overview, Planets, Bhava, Panchang, Vargas, Dasha, Yogas, Settings |
| `src/components/AdvancedSections.tsx` | Ashtakavarga & Sade Sati, Live Transits, Kundali Matching |
| `src/components/BirthDetailsDrawer.tsx` | Full Birth Details editor & offline/online geocoder |
| `src/components/PrintableA4Report.tsx` | Report configuration panel & forced-light A4 PDF template |
| `src/components/PWAInstallButton.tsx` | Progressive Web App install prompt trigger |
