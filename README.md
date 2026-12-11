# Sightline Web App

Web authoring + review + report surface for the Sightline property inspection platform, plus **Sightline Field**, the Android app inspectors use on site (`mobile/` + `android/`, see [Field App (Android)](#field-app-android)).

**Download the APK:** [`dist/sightline-field.apk`](dist/sightline-field.apk) · **Product overview:** [`docs/Sightline-Field-Overview.pdf`](docs/Sightline-Field-Overview.pdf)

## Running

```bash
pnpm install
pnpm dev       # http://localhost:3000
pnpm build     # production build
```

---

## Token System

Design tokens are defined in two places that stay in sync:

| Layer | File | Purpose |
|---|---|---|
| CSS variables + Tailwind theme | `app/globals.css` → `@theme {}` | Source of truth; defines `--color-ink-900`, `--color-indigo-600`, etc. |
| Usage in components | `className="bg-indigo-600 text-ink-900 rounded-btn shadow-cta"` | Tailwind v4 generates utilities from `@theme` variables automatically |

**Rule: never hardcode hex values in components.** Reference the token class (e.g. `bg-indigo-600`) or CSS variable (`var(--color-indigo-600)`). Inline styles are acceptable only for dynamic values (e.g. condition color derived at runtime).

### Key token namespaces

- `ink-{900,700,500,300,100}` — neutral grays
- `indigo-{700,600,50}` — brand accent; used for CTAs, links, active states
- `good / fair / poor / damaged` (+ `-tint` variants) — condition scale; deliberately distinct from indigo so a condition badge never reads as a UI control
- `surface`, `border`, `border-subtle` — backgrounds and dividers
- `banner` (`#0e0f13`) — totals bar background
- `rounded-{pill,btn,card,chip,photo}` — radius tokens
- `shadow-{card,cta,condition-{good,fair,poor,damaged}}` — shadow tokens

### Typography rules

| Family | Variable | Use |
|---|---|---|
| Hanken Grotesk | `--font-sans` (default) | All interface text |
| IBM Plex Mono | `--font-mono` | **All data values** — IDs, prices, counts, dates, codes |
| Source Serif 4 | `--font-serif` | **Report document only** — never in the app UI |

---

## Data-Layer Seam

The mock data layer lives in `lib/data/index.ts`. Every function is async and returns typed domain objects:

```ts
// How to call it (same interface for real and mock):
const inspection = await getInspection("insp-01");
```

**To swap in a real backend**, replace the function bodies in `lib/data/index.ts` with:
- `fetch()` calls to a REST API, or
- Prisma/Drizzle queries, or
- tRPC procedure calls

The TypeScript types in `lib/domain/` act as the contract between the data layer and the UI. The Zod schemas in that same directory can be used to validate API responses at the boundary.

Seed data (one org, two users, two inspections, one full template) lives in `lib/data/seed.ts` — purely for local development.

`// TODO(backend):` markers appear at every seam that needs a real implementation.

---

## Open Questions (marked `// TODO(open-question):` in code)

1. **Condition-set scope** — Currently `ConditionSet` is scoped per-org (one set per workspace). Should individual templates be able to override the org set? If so, `ConditionSet` needs a `templateId` discriminant and resolution logic.

2. **Polymorphic assignee** — Inspections currently have `inspectorId` and `administratorId` (both `string | null`, pointing to User IDs). Should teams be assignable to these slots? If yes, the domain model needs a discriminated union (`{ type: "user"; userId: string } | { type: "team"; teamId: string }`) and the UI needs a team picker.

3. **Backend hosting** — No API routes are wired. The natural fork:
   - **Separate API service** (REST or GraphQL): add `app/api/` route handlers, update `lib/data/` to `fetch()`.
   - **Server Actions** (Next.js): move mutations into `"use server"` functions, keep data layer as-is.
   - **tRPC**: add a router in `server/`, update `lib/data/` to call procedures.

4. **Photo storage** — `InspectionItem.photos[]` is currently an array of strings (placeholders). Real photo capture from the Android app needs a storage backend (S3/GCS) and a sync protocol. The web app only needs to display photos, not upload them.

5. **Auth** — `getCurrentUser()` and `getCurrentOrg()` return seed data. Wire in a session provider (NextAuth, Clerk, etc.) and replace these calls.

---

## File Tree

```
app/
  page.tsx                         Landing / marketing page
  layout.tsx                       Root layout (fonts, CSS)
  (marketing)/                     Route group for future marketing sub-pages
  app/
    layout.tsx                     App shell: sidebar nav + org/user switcher
    page.tsx                       Dashboard: recent inspections, stats
    templates/
      page.tsx                     Template list
      [templateId]/
        page.tsx                   ← loads data
        TemplateEditor.tsx         ★ DEEP: room/item/repair tree editor
    properties/
      page.tsx                     Property list (stub)
    inspections/
      page.tsx                     Inspection list with status + mode badges
      [inspectionId]/
        review/
          page.tsx                 ← loads data
          OfficeReview.tsx         ★ DEEP: repair selection, totals bar, mark-official gate
        report/
          page.tsx                 ← loads data
          ReportDocument.tsx       ★ DEEP: serif report, tenant/office copy toggle, print

components/
  ui/
    Button.tsx                     Primary / secondary / ghost / danger variants
    Card.tsx                       White card with shadow-card
    Badge.tsx                      Status + deploy-mode pills
    Avatar.tsx                     Initials avatar
    RadioList.tsx                  Styled radio group (repair selection)
    SegmentedControl.tsx           Unit-type / mode selector
    ProgressBar.tsx                Stacked condition bar
  condition/
    ConditionDot.tsx               11px colored dot
    ConditionBadge.tsx             Pill with dot + label + optional action
    ConditionSelector.tsx          4-button condition picker (Good/Fair/Poor/Damaged)
  report/                          (reserved for report-specific sub-components)

lib/
  domain/
    index.ts                       Re-exports all types + schemas
    organization.ts                Org, Team
    user.ts                        User
    condition.ts                   ConditionRating, ConditionSet, CANONICAL_CONDITIONS
    template.ts                    Template → Room → Item → RepairOption
    property.ts                    Property
    inspection.ts                  Inspection, InspectionItem, DeployMode, InspectionStatus
    report.ts                      Report, ReportType, reportTypeFromInspectionType()
    helpers.ts                     isItemFinished(), inspectionReadyForOfficial(), calculateInspectionTotal()
  data/
    seed.ts                        Seed org, users, properties, templates, inspections, report
    index.ts                       Mock async data layer — THE BACKEND SEAM
  format/
    index.ts                       formatMoney(), formatDate(), generateItemCode()

styles/
  (see app/globals.css)
```

### Deep vs Stubbed

| Screen | Depth |
|---|---|
| Template Editor | **Deep** — full room/item/repair tree, editable names, price inputs, add/remove, wear-&-tear locked |
| Office Review | **Deep** — items grouped by room, repair selection with RadioList, unfinished-items gate, totals bar, mark-official |
| Report Document | **Deep** — serif card, meta block, condition stats + bar, itemized entries, charges table, certification + signatures, tenant/office toggle, print CSS |
| Dashboard | Functional — stats, recent inspections table, nav |
| Inspections list | Functional — table with status + mode badges, links to review + report |
| Template list | Functional — list with room/item counts |
| Properties list | Stub — read-only list |

---

## Field App (Android)

Sightline Field is the on-site companion to this web app. It's an offline-first React UI (`mobile/`) packaged in a thin native Android shell (`android/`). It shares this repo's domain model and seed data (`lib/domain`, `lib/data/seed.ts`, `lib/format`) directly, so business rules such as `isItemFinished`, `inspectionReadyForOfficial`, `calculateInspectionTotal` and item-code generation are the same on web and mobile.

### What it does

| Screen | Purpose |
|---|---|
| Onboarding | 4-step intro + pick the inspecting user |
| Inspections (home) | Status counters (in field / to review / official), search, progress rings, condition bars |
| New inspection | Property (or add one), type (move-out / move-in / periodic), template, on-site vs workflow, date, inspector/admin |
| Capture | Room list with per-item condition dots → item screen: 2×2 condition picker, repair options (move-out), camera/gallery photos, notes with quick tags, next/prev through every item code |
| Office review | Mobile port of `OfficeReview`: unfinished-items gate, repair selection grouped by room, room subtotals, totals banner, mark official / reopen |
| Report | Serif report (chargeback / move-in baseline / photo documentation), tenant/office copy toggle, condition summary, photos, charges table, **finger signatures** for inspector + tenant, print / save as PDF, share summary, mark sent |
| Properties | List + add property |
| Templates | List + mobile editor (rename items, edit abbreviations and prices, add/remove repairs and items, duplicate). Wear & tear stays locked |
| Settings | Switch user, storage stats, condition legend, reset demo data |

### How the gaps were filled

- **Persistence:** workspace state goes to `localStorage` and photos (downscaled to 1280px JPEG) to IndexedDB. Every mutation goes through `mobile/src/store.tsx`, which acts as the sync seam (`TODO(backend)`).
- **Photo capture** (open question 4): `<input type=file capture>` is wired natively to the system camera (via a tiny `PhotoProvider`) or the gallery. No CAMERA permission is needed.
- **Tenant signature capture** (`TODO(backend)` in `report.ts`): canvas signature pad, stored per report.
- **PDF export:** Android's print framework (`WebView.createPrintDocumentAdapter`), so "Save as PDF" works out of the box.
- **Charge rules:** only move-out produces charges. Move-in/periodic items and "Good" ratings default to *Wear & tear, no charge*, so they count as finished.
- **On-site vs workflow:** on-site inspectors pick repairs in the field and can go straight to official. In workflow mode, repair choice is optional in the field and finished in office review.

### Building

```bash
# Debian/Ubuntu toolchain (no Gradle / Android Studio needed)
sudo apt install android-sdk-platform-23 android-sdk-build-tools dalvik-exchange apksigner zipalign default-jdk
./android/build.sh          # builds mobile/ with Vite, then the signed APK → dist/sightline-field.apk
```

`build.sh` also works with a regular Android SDK (`ANDROID_HOME`) and prefers `d8` when it's there. To develop the UI in a browser, run `cd mobile && npm install && npm run dev`.

Install: `adb install dist/sightline-field.apk`, or copy the file to a phone and allow "install unknown apps". minSdk 23 (Android 6.0), targetSdk 34.

**Signing:** the build signs with a local *development* keystore (`android/keystore/sightline-dev.jks`, generated on first build and git-ignored). For store releases, pass `KEYSTORE=… KS_PASS=… KS_ALIAS=…`. An APK signed with a different key can't be installed over an existing one; uninstall first.
