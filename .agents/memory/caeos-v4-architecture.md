---
name: CAEOS v4.0 Architecture
description: Key decisions and patterns for the CAEOS v4.0 upgrade — all components, evidence-based auditing, 12-phase pipeline, plan file.
---

# CAEOS v4.0 Architecture Decisions

## Component Count
- 63 total .tsx components in src/components/
- 9 new/upgraded in v4.0
- All lazy-loaded via `lazy(() => import(...).then(m => ({ default: m.X })))` pattern

## v4.0 New Components (all in `src/components/`)
- `ArchitecturalHealthEngine.tsx` — Props: `{ blueprint, constitution, forecast, locale, onClose }` — forecast required
- `RepositoryGenerationAuthority.tsx` — Props: `{ blueprint, constitution, locale, projectName?, onClose, onConflict? }` — uses jszip
- `SecurityLawPanel.tsx` — Props: `{ blueprint, constitution, locale, onClose }`
- `DevSecOpsPanel.tsx` — Props: `{ blueprint, constitution, locale, onClose }`
- `QualityLawPanel.tsx` — Props: `{ blueprint, constitution, locale, onClose }`
- `ConflictReporter.tsx` — Props: `{ conflicts, locale, onResolve, onIgnore?, onClose, title? }`
- `ExecutionPipeline12.tsx` — Props: `{ currentStep, locale, compact? }`
- `GovernanceLawPanel.tsx` — Props: `{ blueprint, constitution, locale, onClose }` — 8 governance laws
- `AutonomousExecutionMode.tsx` — Props: `{ blueprint, constitution, projectName?, locale, onClose }` — live 12-phase simulator

## State Variables in App.tsx (v4.0)
```
showHealthEngine, showRepoAuthority, showSecurityLaw, showDevSecOps,
showQualityLaw, showConflictReport, conflictData,
showGovLaw, showAutoExec
```

## Constitutional Auditor 2.0 (SovereignAuditor.tsx)
Evidence records: `{ file, line, reason, impact: "critical"|"high"|"medium"|"low"|"none", remediation, passed }`
Status: "Passed" | "Warning" | "Review" | "Violation"

## Pre-existing TS Errors Fixed
- `App.tsx:418` — `decisions?.[0]?.recommendation` → `decisions?.[0]?.options?.[0]?.name`
- `App.tsx:3164` — `decisions={answers}` → `decisions={Object.values(answers)}`
- `App.tsx:4025` — `addToast(msg, "success")` → `addToast("success", msg)` (addToast is type-first)
- `CollaborationHub.tsx:268` — `u.name` → `(u as any).name`
- `IntentComposer.tsx:204` — prop type `(v: string) => void` → `(v: string | ((prev: string) => string)) => void`
- `MarketplacePage.tsx:54` — `const cardVariants = {…}` → `const cardVariants: import("framer-motion").Variants = {…}`

## addToast Signature
`addToast(type: ToastType, msg: string)` — type FIRST, message SECOND

## JSZip
jszip + @types/jszip installed. RepositoryGenerationAuthority imports `import JSZip from "jszip"`.

## Plan File
`DEVELOPMENT_PLAN.md` at project root — full 12-phase status, vulnerability analysis, 15 revolutionary suggestions, 4-version roadmap.

## Version Strings
Header/Hero badge: v4.0 | Footer: v4.0 | Stats: "12 Execution Phases"
