---
name: CAEOS v4.0 Architecture
description: Key decisions and patterns for the CAEOS v4.0 upgrade — new components, evidence-based auditing, 12-phase pipeline.
---

# CAEOS v4.0 Architecture Decisions

## New Components (all in `src/components/`)
- `ArchitecturalHealthEngine.tsx` — Props: `{ blueprint, constitution, forecast, locale, onClose }` — forecast is required
- `RepositoryGenerationAuthority.tsx` — Props: `{ blueprint, constitution, locale, projectName?, onClose, onConflict? }` — uses jszip (installed)
- `SecurityLawPanel.tsx` — Props: `{ blueprint, constitution, locale, onClose }`
- `DevSecOpsPanel.tsx` — Props: `{ blueprint, constitution, locale, onClose }`
- `QualityLawPanel.tsx` — Props: `{ blueprint, constitution, locale, onClose }`
- `ConflictReporter.tsx` — Props: `{ conflicts, locale, onResolve, onIgnore?, onClose, title? }` — accepts `string[]` or `ConflictItem[]`
- `ExecutionPipeline12.tsx` — Props: `{ currentStep, locale, compact? }` — mapToStage maps 12 phases to 5 UI steps

## State Variables Added to App.tsx
```
showHealthEngine, showRepoAuthority, showSecurityLaw, showDevSecOps, showQualityLaw, showConflictReport, conflictData
```

## Constitutional Auditor 2.0 (SovereignAuditor.tsx)
Evidence records now have: `{ file, line, reason, impact: "critical"|"high"|"medium"|"low"|"none", remediation, passed }`
Status now includes: "Passed" | "Warning" | "Review" | "Violation"

**Why:** CAEOS v4.0 spec requires evidence-based findings with File, Line, Reason, Impact, Remediation visible in UI.

## Version Strings
- Header badge: v4.0 (was v1.5)
- Hero badge: v4.0 (was v1.5)  
- Footer: v4.0 (was v1.3)
- Stats: "12 Execution Phases" (was "5 AI Pipeline Stages")

## JSZip
jszip was not pre-installed — installed via `npm install jszip @types/jszip` for RepositoryGenerationAuthority.
