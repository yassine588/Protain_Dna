# Project Brief — PROD-003: HelixForge (Protain_Dna Cloud Bioinformatics Workbench)

> **Project ID:** `PROD-003` | **Owner:** `operations_pm` / `product_tech_lead`
> **Target Date:** `2026-12-09` | **Health:** `GREEN` | **Folder:** `ventures/products/protain-dna/`

---

## 1. Objective & Scope

Build and package **HelixForge (Protain_Dna Cloud Bioinformatics Workbench)** — a V1 full-stack cloud bioinformatics SaaS platform (**Next.js** frontend + **FastAPI / BioPython** backend) designed for academic labs, universities, and biotech R&D teams, accompanied by a commercial **Pricing Model** and **University Pitch Deck**.

### Core V1 In-Scope Deliverables
1. **DNA / Protein Analyzer:** Sequence validation (FASTA / raw input), GC content, melting temperature, molecular weight, isoelectric point (pI), amino acid composition, hydropathy/GRAVY metrics, and translation utilities powered by BioPython.
2. **6-Frame Peptide-to-Gene Epitope Scanner:** Translates target nucleotide sequences across all 6 reading frames (3 forward, 3 reverse-complement) and locates exact/motif peptide & epitope hits with frame, coordinates, and strand annotations.
3. **MSA + Conservation Viewer:** Multi-sequence alignment ingestion/generation with per-column conservation scoring, consensus sequence extraction, and interactive color-coded alignment visualization.
4. **Codon Optimizer:** Host-organism codon usage optimization (e.g., *E. coli*, *S. cerevisiae*, *H. sapiens*) with CAI (Codon Adaptation Index), GC balancing, and restriction-site avoidance metrics.
5. **PCR Primer Designer:** Automated forward/reverse primer pair generation with Tm matching, GC clamp checks, amplicon length targeting, and hairpin/dimer risk flags.
6. **3D Protein Structure Viewer:** Interactive browser-based 3D molecular visualization (PDB ID fetch / uploaded PDB/mmCIF support) with representation toggles (cartoon, surface, sticks) and residue inspection.
7. **Publication SVG / Methods Export:** One-click export of publication-ready vector graphics (SVG) for sequence/alignment/analysis charts plus auto-generated reproducible Methods text snippets citing parameters and tool versions.
8. **SaaS Landing Page & Pricing:** Conversion-ready landing page showcasing workbench capabilities, interactive demo/preview entry, and transparent SaaS + Academic/University tier pricing aligned with `finance_revenue_lead`'s pricing model.
9. **University Pitch Deck:** Executive-ready institutional pitch deck targeting university biology/bioinformatics departments (problem, workbench live capabilities, teaching/research ROI, site-license pricing, and pilot rollout plan).

---

## 2. Explicit Non-Goals & Guardrails

- **No Unapproved Cloud / API Spend:** All V1 development and local verification must run cleanly with zero paid third-party API keys, paid compute clusters, or paid SaaS subscriptions unless explicitly approved by the CEO in `hq/DECISIONS.md`.
- **No Clinical / Diagnostic Claims:** V1 is strictly for academic research, teaching, and biotech R&D workflows (not HIPAA/FDA-regulated clinical diagnostics).
- **No Public Production Deployment or External Outreach Without CEO Sign-Off:** Do **not** deploy publicly to production, register paid domains, enable live billing, or send the University Pitch Deck externally until the CEO explicitly approves the launch decision in `hq/DECISIONS.md`.

---

## 3. Target Architecture & Milestones

| Milestone | Owner | Target Date | Deliverable |
| :--- | :--- | :--- | :--- |
| M1: SOP-02 Kickoff & Spec Lock | `operations_pm` | `2026-12-02` | `PROJECTS.md`, `WEEKLY_SPRINTS.md`, `BRIEF.md`, `CHECKLIST.md` |
| M2: FastAPI + BioPython Core APIs | `product_tech_lead` | `2026-12-06` | All 6 analytical/export endpoints + automated `pytest` suite |
| M3: Pricing Model & University Pitch Deck | `finance_revenue_lead` / `sales_marketing_lead` | `2026-12-07` | Tiered SaaS & site-license pricing model + University Pitch Deck |
| M4: Next.js Cloud Workbench & Landing Page | `product_tech_lead` | `2026-12-08` | Interactive workbench UI, 3D viewer, SVG/Methods export, SaaS Landing & Pricing |
| M5: SOP-03 Pre-Ship QA & CEO Gate | `operations_pm` | `2026-12-09` | Full `CHECKLIST.md` verification + CEO launch proposal in `hq/DECISIONS.md` |

---

## 4. Acceptance Criteria (SOP-03 QA Gate)

All criteria below must pass before staging the CEO deployment/launch approval in `hq/DECISIONS.md`:
1. **Backend Analytical Accuracy & Tests:** FastAPI + BioPython endpoints return valid schemas and scientifically consistent outputs across all modules (DNA/Protein Analyzer, 6-Frame Epitope Scanner, MSA + Conservation, Codon Optimizer, PCR Primer Designer, Publication SVG/Methods Export) with automated `pytest` passing cleanly.
2. **Frontend Build & Integration:** Next.js application compiles cleanly (`npm run build` / TypeScript checks pass with zero errors) and integrates end-to-end with the FastAPI backend.
3. **3D Protein Structure Viewer & Export Verification:** 3D viewer renders sample PDB structures smoothly with interactive controls; SVG exports open as valid vector graphics and Methods exports accurately reflect run parameters.
4. **Commercial Readiness:** SaaS Landing Page & Pricing section matches the validated pricing model, and the University Pitch Deck is complete and ready for CEO review.
5. **Responsive UX & Guardrail Compliance:** Workbench and landing page render cleanly on desktop and mobile viewports with zero console errors, zero hardcoded secrets, and zero unapproved paid dependencies.
