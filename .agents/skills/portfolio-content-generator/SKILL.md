---
name: portfolio-content-generator
description: >-
  Generate and update Work case studies (content/work/*.mdx), smaller shipped
  releases (content/shipped.json), and About/Experience content (content/about.json)
  for Hanif Maulana's portfolio. Enforces retro-pixel MDX block syntax, Zod schemas,
  candid PM voice, and Pasal 12 NDA / confidentiality guardrails.
---

# Portfolio Content Generator (`hanif-portfolio`)

Use this skill whenever Hanif asks to add, draft, update, or polish content on his portfolio:
- **Work Case Studies:** `content/work/<slug>.mdx`
- **Smaller Shipped Releases:** `content/shipped.json`
- **About & Experience:** `content/about.json`

---

## 1. Pre-Flight: NDA & Honesty Guardrails (MANDATORY)

Before writing or publishing any file, enforce **Pasal 12 Kerahasiaan Informasi** and portfolio integrity rules:

1. **Draft by Default for Unreleased Work:**
   - Any feature that is `Ongoing`, `Scoped`, or not yet publicly launched **MUST** have `published: false` in frontmatter so it is hidden from `/`, `/work`, `/work/[slug]`, and `/sitemap.xml` and only visible inside `/admin`.
   - Only set `published: true` for work that is **Shipped** or **Concept** (solo exploration).
2. **Never Expose Sensitive Company Details (especially when `published: true`):**
   - **NO** employee/stakeholder names (use role titles: `Ops Manager`, `UI/UX Designer`, `Engineering Lead`).
   - **NO** internal emails, WhatsApp numbers, private Figma/ClickUp IDs, or DB identifiers (`role_id`, `product_id`, `skill_id`).
   - **NO** unannounced business expansion plans, pricing/cost formulas, tax/billing policies, internal spreadsheet flaws, or internal admin URLs (`my.komerce` → use `"Internal Web Admin"`).
3. **Zero Fake or Placeholder Metrics:**
   - **NEVER** fabricate numbers or leave `"— → —"` rows or `draftNote` / `"still measuring"` badges.
   - Use honest qualitative before/after shifts (`Manual, ad hoc` → `Auto-generated per event`) or single-anchor scope proofs (`before: ""`, `after: "3 document types across 2 surfaces"`).

---

## 2. Workflow: Generating Work Case Studies (`content/work/<slug>.mdx`)

### Step A — Gather Context
1. Check existing files in `content/work/*.mdx` for current `order` numbers and tone.
2. If the project is from Komerce, read relevant PRDs/notes (e.g., `komerce-product-kb` or local PRD files) and extract:
   - What broke / the real operational pain
   - Real constraints (2-engineer squad, 2-week sprints, multi-surface sync, zero downtime)
   - Options evaluated & why one was chosen (plus deliberate scope cuts)
   - How the workflow/guardrails work

### Step B — Frontmatter Schema (`lib/content.ts`)
```yaml
---
title: "Project Title"
summary: "1–2 crisp sentences: what broke, what changed, and the core shift."
role: "Associate Product Manager"
timeline: "Q2 – Q3 2026"
team: "2 engineers, 1 designer"
surface: "Internal Web Admin, Staff Mobile App"
status: "Shipped"                    # "Shipped" | "Ongoing" | "Concept"
product: "Komtim"                    # "Komtim" | "Komlabs" | "Concept"
tier: "flagship"                     # "flagship" | "supporting" | "concept"
tags: ["B2B", "Ops tooling", "Workflow"]
stack: ["Figma", "PRD & Gherkin", "Notion"]
featured: true                       # true = prioritized in Home WorkDeck (max 4)
published: false                     # false = /admin Draft only; true = live on site
order: 5
coverLabel: "ShortWord"              # <= 10 chars for pixel banner
icon: "person"                       # person | merge | window | flask | cup | chart | mobile | rocket | cart | doc | spark | gear
accent: "#d7ff69"                    # #d7ff69 | #a8a6f5 | #8ed1f5 | #ffb37a | #ffd23f | #ff8fb3
headlineMetric: "Old state → New state (1-line punchy shift)"
metrics:
  - label: "Metric or Shift Name"
    before: "Old state"              # leave "" for single-anchor proof
    after: "New state"
    note: "Optional short qualifier"
---
```

### Step C — Narrative Spine & Tone
- **Tone:** Candid, operator-level PM voice. Max 3 lines per paragraph. Bold-lead bullets (`**Claim.** Explanation.`). Avoid AI clichés (*"spearheaded"*, *"seamless holistic"*, *"empowered stakeholders"*, *"game-changer"*).
- **Flagship Spine (`##` headings auto-generate the desktop TOC):**
  1. `## Context`
  2. `## The problem`
  3. `## Constraints`
  4. `## Options & decision` *(comparison table + rationale)*
  5. `## How it works`
  6. `## Outcome`
  7. `## Takeaways` *(**What worked well.**, **What I'd do differently.**, **What's still open.**)*
- **Concept Spine:** `## Why I explored this` → `## What I practiced` → `<Callout title="Unshipped concept" tone="ink">`.

### Step D — Custom MDX Visual Blocks (`components/mdx.tsx`)
> [!CAUTION]
> `next-mdx-remote@6` runs with `blockJS: true` by default. **NEVER use `{...}` JS expressions in MDX JSX props.** Use **pure string attributes and nested JSX children only**.

Available blocks:
- **Callout:** `<Callout title="Deliberate cut" tone="lime | orange | ink">...</Callout>`
- **FlowSteps:**
  ```mdx
  <FlowSteps title="Pipeline title">
    <Step num="01" label="Step name" detail="Concise 1-sentence detail." />
    <Step num="02" label="Next step" detail="Concise 1-sentence detail." />
  </FlowSteps>
  ```
- **BeforeAfter:**
  ```mdx
  <BeforeAfter title="Old flow vs. new model">
    <CompareRow label="Area" before="Old state" after="New state" />
  </BeforeAfter>
  ```
- **RuleGrid:**
  ```mdx
  <RuleGrid title="Locked-in guardrails">
    <Rule title="Rule title" detail="How it behaves and why." />
  </RuleGrid>
  ```
- **Artifact:** `<Artifact src="/optional/path.png" label="Wireframe label" note="Caption" />`

---

## 3. Workflow: Updating `content/shipped.json`

Use `content/shipped.json` for smaller **already-shipped** releases that don't need a full case study. Keep every entry generalized and NDA-safe:

```json
{
  "id": "kebab-case-id",
  "title": "Short Release Title",
  "product": "Komtim",
  "status": "Shipped",
  "surface": "Staff Mobile App",
  "quarter": "Q2 2026",
  "oneLiner": "Single crisp sentence under 120 chars.",
  "detail": "1–2 sentences shown when the user expands the row on /work.",
  "tags": ["Mobile", "Scheduling"]
}
```
*(Valid `product`: `"Komtim" | "Komlabs" | "Komerce"`. Valid `status`: `"Shipped" | "Scoped"` — keep public entries `"Shipped"`.)*

---

## 4. Workflow: Updating `content/about.json`

Read `content/about.json` first and preserve its exact Zod schema (`lib/about.ts`):
- `headline`: string
- `bio`: array of concise, candid paragraphs
- `quickFacts`: `{ label, value }[]`
- `principles`: `{ title, body }[]` (keep concrete, non-cliché PM principles)
- `experience`: `{ role, org, period, note }[]` (most recent first; Home shows top 3)

---

## 5. Verification Before Finishing

1. Run `npx tsc --noEmit` to verify TypeScript & schema compatibility.
2. Run a quick regex check for sensitive terms (`Tari|Ipul|Chanif|TATA|Ragil|Nofi|Syeif|Deny|my\.komerce|draftNote|still measuring`) on any `published: true` files.
3. **Dev-server collision rule:** Do **not** run `pnpm build` while `next dev` is running in the same `.next` directory (it causes `Cannot find module './xxx.js'` runtime errors). Either stop the dev server before `pnpm build`, or validate with `npx tsc --noEmit` + live `/work` & `/admin` checks.
