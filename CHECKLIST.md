# Pre-Ship & Delivery Checklist — PROD-003: HelixForge (Protain_Dna Cloud Bioinformatics Workbench)

> **Project ID:** `PROD-003` | **Owner:** `operations_pm` / `product_tech_lead` | **Target Date:** `2026-12-09`
> **Brief:** [BRIEF.md](file:///C:/Users/a/.gemini/antigravity/scratch/company-hq/ventures/products/protain-dna/BRIEF.md)

---

## Step 1 — Kickoff & Architecture Setup (SOP-02)
- [x] Register `PROD-003` (**HelixForge — Protain_Dna Cloud Bioinformatics Workbench**) in `operations/PROJECTS.md` with `GREEN` health and `2026-12-09` target date
- [x] Add `PROD-003` sprint tasks to `operations/WEEKLY_SPRINTS.md` across Product/Tech, Sales/Marketing, Finance, and Operations
- [x] Create `BRIEF.md` and `CHECKLIST.md` inside `ventures/products/protain-dna/`
- [ ] Scaffold full-stack project structure (`backend/` FastAPI + BioPython, `frontend/` Next.js + Tailwind/TypeScript, `docs/` Pitch Deck & Pricing)

## Step 2 — Backend Build (FastAPI + BioPython)
- [ ] Implement **DNA / Protein Analyzer** endpoint (FASTA/raw parsing, GC%, Tm, MW, pI, AA composition, hydropathy, translation)
- [ ] Implement **6-Frame Peptide-to-Gene Epitope Scanner** endpoint (all 6 reading frames, strand/coordinate mapping, motif hit highlighting)
- [ ] Implement **MSA + Conservation Viewer** endpoint (multi-sequence alignment processing, per-column conservation scores, consensus sequence)
- [ ] Implement **Codon Optimizer** endpoint (host organism tables, CAI calculation, GC balancing, restriction-site check)
- [ ] Implement **PCR Primer Designer** endpoint (forward/reverse pairs, Tm matching, GC clamp, amplicon length, dimer/hairpin flags)
- [ ] Implement **Publication SVG / Methods Export** endpoint (valid SVG chart generation + reproducible Methods paragraph export)
- [ ] Add CORS, input validation, graceful error handling, and OpenAPI schema documentation
- [ ] Write automated `pytest` unit & API integration tests covering all endpoints and edge cases

## Step 3 — Frontend Build (Next.js Cloud Workbench)
- [ ] Build workbench shell & navigation across all 6 core bioinformatics modules with sample preset datasets for instant demoing
- [ ] Build interactive UI for **DNA/Protein Analyzer**, **6-Frame Epitope Scanner**, **MSA + Conservation Viewer**, **Codon Optimizer**, and **PCR Primer Designer**
- [ ] Integrate **3D Protein Structure Viewer** (PDB ID lookup + file upload, cartoon/surface/stick controls, residue hover/selection)
- [ ] Wire **Publication SVG / Methods Export** download & copy-to-clipboard actions across analysis views
- [ ] Build **SaaS Landing Page & Pricing** view aligned with HelixForge positioning and tiered pricing model

## Step 4 — Commercial & Institutional Assets
- [ ] Complete **Pricing Model** (Free Academic / Pro Researcher / Biotech Team / University Site License) with unit economics and hosting cost ceiling reviewed by `finance_revenue_lead`
- [ ] Complete **University Pitch Deck** (problem, live workbench tour, teaching/research ROI, institutional site-license offer, pilot roadmap) reviewed by `sales_marketing_lead`

## Step 5 — Pre-Ship QA Verification Gate (SOP-03)
- [ ] Backend automated test suite (`pytest -v`) passes with zero failures
- [ ] Frontend TypeScript check and production build (`npm run build`) pass with zero errors
- [ ] End-to-end smoke test of all 7 technical modules (DNA/Protein Analyzer, 6-Frame Epitope Scanner, MSA + Conservation, Codon Optimizer, PCR Primer Designer, 3D Structure Viewer, Publication SVG/Methods Export) verified with sample biological inputs
- [ ] Exported SVG files render cleanly as valid vector graphics and Methods text accurately reflects analysis parameters
- [ ] Responsive layout check (desktop `~1280px` and mobile `~375px`) passes with zero console errors or broken assets
- [ ] Guardrail audit passed: zero hardcoded secrets, zero unapproved paid API/cloud spend, and no clinical diagnostic claims

## Step 6 — CEO Launch & Deployment Sign-Off Gate
- [ ] Stage CEO approval decision in `hq/DECISIONS.md` with QA evidence summary, pricing model, hosting cost breakdown, and deployment/university-outreach plan
- [ ] **CEO Approval Received:** Explicit CEO `[APPROVE]` recorded before any public production deployment, paid domain/hosting spend, or external pitch deck distribution
