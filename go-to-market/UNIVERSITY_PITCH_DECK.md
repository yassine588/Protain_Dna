# HelixForge — University & Academic Pitch Deck

> **Product:** `PROD-003` — **HelixForge** (Cloud Bioinformatics Workbench evolved from `Protain_Dna`)  
> **Audience:** University Department Chairs, Bioinformatics & Molecular Biology PIs, Academic IT & Procurement  
> **Format:** 12-Slide Executive Deck (Interactive HTML version: [PITCH_DECK.html](file:///C:/Users/a/.gemini/antigravity/scratch/company-hq/ventures/products/protain-dna/go-to-market/PITCH_DECK.html))

---

## Slide 1: Title
# **HelixForge**
### Cloud Bioinformatics Workbench for Modern Research & Teaching Labs

- **One browser tab. Zero IT install. Publication-ready genomics & proteomics.**
- Sequence Analysis · 6-Frame Peptide & Epitope Mapping · Multiple Sequence Alignment · Primer Design · Codon Optimization · 3D Structure Viewer · 1-Click Journal Figures
- Built for **University Teaching Labs, Academic Research Groups, and Biotech R&D Teams**
- *Evolved from open-source `Protain_Dna` agricultural & immunological research workflows*

**Speaker Note:** Open by framing HelixForge as the modern, browser-native successor to both overpriced legacy desktop suites and brittle 1990s web portals.

---

## Slide 2: The Problem
## **Academic Bioinformatics Is Trapped Between Two Broken Extremes**

| Pain Point | Legacy Desktop Suites (SnapGene, Geneious Prime) | Fragmented 1990s Web Tools (NCBI, Expasy, EMBOSS) |
| :--- | :--- | :--- |
| **Budget Impact** | **$500–$1,200+ per seat/year** — drains grant funds and locks out undergrads | "Free" in license cost, but burns **5–10 hours/week** per researcher in manual copy-pasting |
| **IT & Teaching Friction** | OS conflicts (macOS/Windows/Linux), license-key servers, lab computer imaging delays | Broken bookmarks, inconsistent FASTA formats, zero session persistence |
| **Reproducibility** | Files trapped on personal laptops; painful collaboration across lab members | No audit trail, no saved parameters, non-vector screenshots for papers |
| **Workflow Gaps** | Over-engineered for routine teaching; missing specialized peptide-to-DNA epitope mappers | 7 separate tabs needed to go from DNA sequence → translation → alignment → primers → figure |

> **Bottom Line:** Universities overpay for desktop licenses that students can't install on personal laptops—or force researchers to duct-tape 1990s web forms together before every paper deadline.

---

## Slide 3: The Solution
## **HelixForge: The Zero-Install Cloud Bioinformatics Workbench**

Everything a wet-lab biologist, bioinformatics PI, or undergraduate cohort needs—unified in a single fast browser workspace:

1. **Sequence Analysis & Annotation** — Instant FASTA/GenBank/EMBL parsing, GC% sliding windows, ORF detection, restriction maps, and physicochemical protein metrics (MW, pI, GRAVY).
2. **6-Frame Peptide & Epitope Mapping** — Linear-time reverse-translation & sliding-window codon matching across all 6 reading frames (solves combinatorial explosion on long immunogenic peptides).
3. **Multiple Sequence Alignment (MSA)** — Interactive DNA & protein alignment with conservation heatmaps, consensus tracks, and mutation highlighting.
4. **Codon Optimization** — Organism-specific codon usage tables (*E. coli*, *S. cerevisiae*, *H. sapiens*, *T. aestivum*) with CAI scoring and restriction-site avoidance.
5. **Primer Design & In-Silico PCR** — Automated $T_m$, GC clamp, hairpin/dimer checks, and amplicon verification.
6. **Interactive 3D Structure Viewer** — Browser-native PDB / AlphaFold structure rendering with highlighted epitope and mutation residues.
7. **1-Click Journal Figures** — Export crisp **300 DPI SVG / PDF** figures plus auto-generated Methods paragraphs and BibTeX citations.

---

## Slide 4: Live Case Study
## **Real Research Workflow: Wheat `Gli-D2` Celiac Epitope Mapping**

*Originating directly from the `Protain_Dna` research pipeline for gluten immunogenicity analysis:*

- **Target Sequence:** *Triticum aestivum* $\alpha/\beta$-gliadin gene **`Gli-D2`** (`828 bp` coding sequence / `276 AA`).
- **The Challenge:** Mapping immunogenic celiac T-cell epitopes (e.g., `TQQPQQPFPQ` [10 AA / 30 bp], `SQQPQQPFPQPQ` [12 AA / 36 bp], and 24–36 AA toxic motifs like `FPQQPQLPFPQQPQQPFPQPQQPQ`) back to exact nucleotide coordinates in `Gli-D2`.
  - Naive Cartesian reverse-translation of a 24-AA peptide generates **$>10^{15}$ candidate DNA sequences**, crashing standard scripts.
- **The HelixForge Workflow (< 2 seconds in-browser):**
  1. Paste `Gli-D2` FASTA + load panel of 8 celiac epitope peptides.
  2. Linear-time 6-frame codon scanner maps exact & synonymous nucleotide loci instantaneously.
  3. Generate interactive DNA–Protein dual alignment table + highlight immunogenic hotspots on the 3D gliadin model.
  4. Click **Export Figure** → publication-ready 300 DPI SVG + reproducible Methods snippet for CRISPR/breeding knockout papers.

> **Result:** Turns a multi-script Python/BLAST/Excel workflow into a **2-minute reproducible browser session** any grad student or agronomist can run.

---

## Slide 5: Competitive Matrix
## **Why Labs Switch to HelixForge**

| Capability | **HelixForge** | SnapGene | Geneious Prime | Benchling | NCBI / Expasy |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **100% Browser-Native (Zero Install)** | **Yes** | No (Desktop) | No (Desktop) | Yes | Partial (Fragmented) |
| **6-Frame Peptide/Epitope-to-DNA Mapper** | **Native** | No | Plugin / Manual | No | Manual Scripts |
| **MSA + Primer Design + Codon Opt.** | **All-in-One** | Partial (No MSA) | Yes | Partial | Separate Portals |
| **Interactive 3D Structure Viewer** | **Built-in** | No | Basic | No | External (iCn3D) |
| **1-Click 300 DPI SVG/PDF + Auto-Methods** | **Yes** | PNG/SVG only | Export only | No | No |
| **Teaching Lab Instant Onboarding** | **< 60 sec** | IT License Keys | IT License Keys | Complex Setup | No Workspace |
| **Academic Pricing** | **Free / $19 mo / $3.5k Campus** | ~$400–$800+/seat/yr | ~$600–$1,200+/seat/yr | Enterprise ($$$) | Free (No Support) |

---

## Slide 6: Built for University Teaching Labs
## **Eliminate Lab-Day IT Bottlenecks Forever**

- **Zero IT Installation:** Runs in Chrome, Firefox, Safari, or Edge on Windows, macOS, Linux, and Chromebooks. No admin privileges, no license servers, no broken local Python environments.
- **Instant Cohort Onboarding:** Share a single course link—50 to 500 students enter the same pre-loaded lab module (e.g., *Gli-D2 Epitope Mapping*, *PCR Primer Lab*, *Codon Optimization*) in under 60 seconds.
- **Reproducible Student Submissions:** Every analysis exports a timestamped **Lab Report Bundle** (parameters + alignment SVG + raw sequences) for fast TA grading and academic integrity.
- **Bring-Your-Own-Device Ready:** Works identically in lecture halls, remote hybrid classes, and campus computer labs.

> **Impact for Department Chairs:** Reclaim 10+ hours of IT setup per semester and cut teaching-lab software licensing costs by **60–80%**.

---

## Slide 7: Built for Research Labs
## **From Raw FASTA to Reviewer-Ready Manuscript in Minutes**

- **Publication-Ready 300 DPI Vector Exports:** Export crisp **SVG and PDF** sequence maps, conservation heatmaps, epitope overlays, and primer tracks formatted for *Nature*, *Cell*, *Bioinformatics*, and *Plant Physiology*—no Adobe Illustrator cleanup required.
- **Auto-Generated Methods & BibTeX Citations:** Every run automatically drafts a reproducible Methods paragraph (algorithm versions, scoring matrices, $T_m$ parameters, codon tables) plus one-click `.bib` citation export.
- **Reproducible Project Snapshots:** Share immutable analysis links with co-authors and peer reviewers so supplementary figures can be verified in one click.
- **Grant-Friendly Economics:** Fits effortlessly inside discretionary lab supplies or core facility budgets without enterprise procurement delays.

---

## Slide 8: Security, Data Privacy & Compliance
## **Institutional-Grade Data Stewardship**

Academic labs handle unpublished sequences, pre-patent constructs, and grant-funded IP. HelixForge is engineered for privacy from day one:

- **Client-Side & Private Compute Architecture:** Core sequence analysis, 6-frame translation, and epitope mapping can execute directly in isolated browser memory or dedicated private containers—**unpublished sequences are never used to train third-party AI models**.
- **Encryption & Access Control:** TLS 1.3 in transit, AES-256 at rest, role-based permissions for Lab Team and Campus workspaces.
- **Compliance Roadmap:**
  - **Now (V1):** GDPR-aligned data handling, zero-retention guest/teaching mode, 1-click full workspace export & deletion.
  - **V2 (Lab & Campus Cloud):** Institutional Data Processing Agreements (DPAs), EU/US regional data residency selection.
  - **V3 (Enterprise Campus):** SAML 2.0 / Shibboleth / EduGAIN SSO, SOC 2 Type II audit readiness, and on-premise Docker/VPC deployment option for sensitive biomedical centers.

---

## Slide 9: Transparent Academic & Institutional Pricing
## **Simple, Grant-Friendly Tiers — No Hidden Seat Traps**

| Tier | Price | Designed For | Key Inclusions |
| :--- | :--- | :--- | :--- |
| **Free Academic** | **$0 / forever** | Students & Solo Explorers (`.edu` / academic email) | Core Sequence Analysis, 6-Frame Translation, Epitope Mapper, 3D Viewer, standard PNG/SVG exports |
| **Researcher Pro** | **$19 / month** *(or $180/yr)* | PhD Candidates, Postdocs & Individual PIs | Unlimited projects, 300 DPI SVG/PDF journal exports, Auto-Methods + BibTeX, batch FASTA, priority compute |
| **Lab Team** | **$199 / month** *(up to 15 seats)* | Research Groups & Core Facilities | Shared lab sequence library, versioned protocols, collaborative annotations, team admin & invoice billing |
| **University Campus License** | **$3,500 – $12,000 / year** *(by FTE/dept size)* | Departments, Faculties & Full Campuses | Unlimited faculty & student seats, Teaching Lab Course Packs, DPA/procurement paperwork, priority onboarding & SSO roadmap |

> **Cost Comparison:** A single 30-seat desktop license renewal for legacy software costs **$18,000–$36,000/yr**. A HelixForge Department License covers **unlimited students and researchers** for **$3,500–$12,000/yr**.

---

## Slide 10: Pilot Program Offer
## **Zero-Risk 30-Day Department Pilot**

Validate HelixForge with your faculty and students before spending a single dollar of department budget:

- **Scope:** Free 30-day full-featured access for **up to 50 researchers, PIs, and students**.
- **White-Glove Onboarding:** 1-on-1 kickoff call + 2 custom pre-loaded datasets or teaching lab modules tailored to your curriculum (e.g., *Gli-D2* epitope mapping, PCR primer lab, or your PI's active gene family).
- **Zero IT Burden:** Browser-based access link ready in **48 hours**—no software tickets or server installs.
- **Clear Success Metrics:** End-of-pilot usage summary (active seats, figures exported, hours saved, faculty feedback survey) to support an easy budget sign-off.
- **Pilot-to-Annual Bonus:** Founding pilot departments receive **25% off Year 1** on any Lab Team or University Campus License.

---

## Slide 11: Product Roadmap
## **Built to Grow With Your Institution**

- **V1 — Core Browser Workbench *(Available Now / Pilot Ready)***
  - Sequence Analysis, 6-Frame Peptide & Epitope Mapping (`Gli-D2` validated), MSA, Codon Optimization, Primer Design, 3D Structure Viewer, 1-Click 300 DPI SVG/PDF & Auto-Methods.
- **V2 — Team Cloud & Batch Pipelines *(Next 6 Months)***
  - Shared Lab Workspaces, High-Throughput Batch FASTA/VCF Pipelines, Course Assignment Packs & TA Grading Exports, Automated NCBI/UniProt Sync, EU/US Data Residency.
- **V3 — AI Sequence Assistant & Institutional SSO *(6–12 Months)***
  - Natural-language Sequence Assistant (design primers, explain mutations, draft Methods sections with strict citation grounding), Shibboleth/EduGAIN/SAML 2.0 Campus SSO, and Private VPC / On-Premise Docker Deployment.

---

## Slide 12: Contact & Next Steps
## **Bring HelixForge to Your Department in 48 Hours**

### **Recommended Next Step: Book a 15-Minute Live Demo & Pilot Kickoff**
1. **Live Walkthrough (15 min):** See the `Gli-D2` epitope mapping, primer design, and 1-click journal figure workflow live in the browser.
2. **Select Pilot Cohort:** Pick 1–2 research labs or 1 upcoming teaching course (up to 50 seats, 30 days free).
3. **Launch in 48 Hours:** Receive your department's zero-install workspace link and custom lab starter pack.

- **Founder & CEO:** Yassine (`yassine588`) — HelixForge (`PROD-003`)
- **Email:** `[founders@helixforge.bio — CEO to confirm domain]`
- **Demo & Pilot Booking:** `[https://cal.com/helixforge-pilot — CEO to confirm link]`
- **Open Research Lineage:** Evolved from `github.com/yassine588/Protain_Dna`
