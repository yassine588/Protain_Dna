# HelixForge — Cloud Bioinformatics Workbench (`Protain_Dna` v2.0)

> **Modern, browser-based molecular biology & bioinformatics studio built for universities, research labs, and individual scientists.**
> Evolved from the original [`yassine588/Protain_Dna`](https://github.com/yassine588/Protain_Dna) wheat `Gli-D2` peptide-to-gene BioPython toolkit into a full-stack commercial SaaS platform.

---

## Core Scientific Modules (V1)

| Module | Scientific Capabilities |
| :--- | :--- |
| **Sequence Analyzer & ORF Finder** | Auto-detect DNA/RNA/Protein, FASTA upload, GC%/AT%, nearest-neighbor $T_m$, dsDNA molecular weight, reverse complement, 6-frame translation, ORF discovery, restriction enzyme cut map (16 enzymes), and BioPython `ProtParam` physicochemical profile ($pI$, GRAVY, instability index, net charge at pH 7.4, secondary structure). |
| **6-Frame Peptide-to-Gene Epitope Scanner** | Supercharged evolution of `protain_dna.py`: maps immunogenic peptides/epitopes (e.g., celiac `Gli-D2` epitopes) back to DNA across all 6 reading frames with configurable mismatch tolerance (0–3 AA) and exact nucleotide/codon coordinates. |
| **Multiple Sequence Alignment (MSA) & Figures** | Global (Needleman-Wunsch) & Local (Smith-Waterman) alignment, progressive center-star MSA, consensus track, per-column conservation %, pairwise identity matrix, SNP/variant detection, and **1-click publication-ready SVG export**. |
| **Codon Optimizer** | Host-specific reverse translation (`E. coli`, `Homo sapiens`, `S. cerevisiae`, `Triticum aestivum`), CAI estimate, GC% optimization, and internal restriction-site avoidance. |
| **PCR Primer Designer** | Nearest-neighbor thermodynamic forward/reverse primer pair screening ($T_m$, GC%, GC clamp, amplicon size, quality scoring). |
| **3D Protein Structure Viewer** | Interactive WebGL 3Dmol.js viewer supporting RCSB PDB & AlphaFold DB structures (Insulin `1ZNI`, CRISPR-Cas9 `4OO8`, GFP `1GFL`, Hemoglobin `1GZX`, Wheat Alpha-Gliadin `AF-P04725-F1`) with cartoon/stick/surface rendering. |
| **Reproducible Academic Methods Export** | 1-click Nature/PLOS/IEEE Methods paragraph + BibTeX citation generator. |

---

## Architecture

```
protain-dna/
├── backend/              # FastAPI + BioPython + Pydantic v2 scientific REST API
│   ├── app/
│   │   ├── main.py       # REST endpoints (/api/v1/*) + OpenAPI docs (/docs)
│   │   ├── bio_engine.py # BioPython analysis, 6-frame scanner, MSA, primers, SVG
│   │   ├── models.py     # Pydantic v2 schemas
│   │   └── presets.py    # Real scientific benchmarks (Gli-D2, GFP, Insulin, PDB/AlphaFold)
│   └── tests/test_api.py # Pytest verification suite
├── frontend/             # Next.js 16 + TypeScript + Tailwind CSS SaaS + Workbench UI
│   ├── app/page.tsx      # Commercial Landing Page, Feature Showcase & Institutional Pricing
│   └── app/workbench/    # Interactive 6-module Cloud Bioinformatics Workbench + 3D Viewer
├── go-to-market/         # University Pitch Deck (MD + interactive HTML) & GTM Strategy
├── PRICING_MODEL.md      # Academic Free, Researcher Pro, Research Lab, University Campus tiers
└── BRIEF.md / CHECKLIST.md
```

---

## Quick Start (Local Development)

### 1. Start the FastAPI Scientific Backend (`http://localhost:8000`)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
Interactive OpenAPI Swagger docs: `http://localhost:8000/docs`

### 2. Start the Next.js Frontend (`http://localhost:3000`)
```powershell
cd frontend
npm run dev
```
- **Commercial Landing & Pricing:** `http://localhost:3000`
- **Cloud Bioinformatics Workbench:** `http://localhost:3000/workbench`

### 3. Run Scientific Backend Tests
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```
