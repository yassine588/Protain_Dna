# HelixForge (`PROD-003`) — SaaS & Institutional Pricing Model

> **Product:** HelixForge — Cloud Bioinformatics Workbench (`PROD-003`)
> **Owner:** `finance_revenue_lead` | **Approval Authority:** CEO (staged in `hq/DECISIONS.md` as `DEC-006`)
> **Status:** DRAFT — Pending CEO Approval | **Current Spend / Revenue Baseline:** `$0.00` spent / `$0.00` collected
> **Margin Policy:** Enforces Company HQ SaaS Gross Margin Floor (`>= 85%` per `finance/FINANCIAL_MODEL.md`)

---

## 1. Pricing Tier Architecture

HelixForge uses a **Product-Led Growth (PLG) -> Lab Expansion -> Institutional Procurement** monetization ladder. The free tier seeds adoption among students and postdocs; individual productivity unlocks Researcher Pro; multi-user collaboration drives Research Lab upgrades; and department/campus procurement locks in high-retention annual ACV.

| Tier | Pricing | Seat Cap | Target Buyer | Core Entitlements & Value Drivers |
| :--- | :--- | :--- | :--- | :--- |
| **Academic Free** | **`$0/mo`** | 1 user | Undergrads, grad students, individual exploration | Core sequence analysis tools (DNA/RNA/Protein translation, GC%, ORF finder, basic alignment), watermark-free basic exports (PNG/FASTA), fair-use sequence & compute limits |
| **Researcher Pro** | **`$19/mo`** or **`$180/yr`** *(save 21%)* | 1 user | PhD candidates, postdocs, independent researchers, biotech scientists | Unlimited sequences, mismatch peptide scanning, primer design, interactive 3D structure viewer, **300 DPI SVG/PDF publication-ready exports**, automated **Methods section generator** |
| **Research Lab** | **`$199/mo`** or **`$1,990/yr`** *(save 17%)* | Up to 12 seats *(~$13.82–$16.58/seat/mo)* | Principal Investigators (PIs), academic labs, seed/Series A biotech teams | All Pro features + shared project workspaces, **batch FASTA pipelines**, priority compute queue, **REST API access**, lab role permissions & workspace sharing |
| **University Department** | **`$3,500/yr`** *(annual invoice)* | Up to 100 seats *($35/seat/yr)* | Biology / Bioinformatics / Genetics departments | All Lab features + **SAML 2.0 / OIDC SSO**, ready-to-use **teaching lab templates**, **procurement-ready PO/invoice billing** (Net-30), faculty onboarding |
| **University Campus-Wide** | **`$9,500/yr`** *(annual invoice)* | Up to 500 seats *($19/seat/yr)* | University IT, Deans of Science, Research Computing | All Department features + campus-wide seat pool, custom course packs, dedicated onboarding, priority SLA support, multi-department admin console |

### Pricing & Billing Guardrails
- **Annual Discount Cap:** Maximum `21%` on Researcher Pro (`$180/yr` vs `$228/yr` monthly) and `17%` on Research Lab (`$1,990/yr` vs `$2,388/yr` monthly) to incentivize upfront annual cash collection without eroding unit margin.
- **Institutional Payment Terms:** Department (`$3,500/yr`) and Campus (`$9,500/yr`) licenses are billed **100% annual upfront via PO / Net-30 invoice** (ACH/Wire preferred to eliminate ~2.9% credit card fees).
- **No Unapproved Discounting:** Custom institutional quotes below `$3,500/yr` or pilot extensions beyond 30 days require explicit CEO sign-off in `hq/DECISIONS.md`.

---

## 2. Unit Economics & Gross Margin Analysis

### 2.1 Infrastructure & Delivery Cost Stack
HelixForge is engineered for **high-margin serverless unit economics**:
- **Frontend:** Vercel (`$0/mo` Hobby during initial pilot -> `$20/mo` Pro at production scale); client-side rendering offloads 3D viewer and SVG export compute to the user's browser.
- **Backend Compute:** FastAPI on Google Cloud Run (scale-to-zero containers; sequence parsing, primer design, and mismatch scanning run in milliseconds per request).
- **Database & Auth:** Managed Postgres / Supabase (`$0/mo` free tier -> `$25/mo` Pro at scale).
- **Payments:** Stripe (`2.9% + $0.30` card processing) for self-serve tiers; ACH/Wire/PO invoicing (`~$5/yr` or `0.8%` capped at `$5`) for institutional licenses.

### 2.2 Per-Tier Unit Economics (Direct COGS vs. Revenue)

| Tier (Billing Cycle) | Monthly Revenue Equiv. | Variable Hosting & Compute / mo | Payment & Billing Fee / mo | Direct Onboarding / Support / mo | Total Direct COGS / mo | Gross Profit / mo | **Gross Margin %** | HQ Floor (`>= 85%`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Academic Free** | `$0.00` | `$0.08` | `$0.00` | `$0.00` | `$0.08` | `-$0.08` | *PLG CAC* | Subsidized by paid tiers |
| **Researcher Pro (Monthly)** | `$19.00` | `$0.35` | `$0.85` | `$0.00` | `$1.20` | `$17.80` | **93.68%** | PASS |
| **Researcher Pro (Annual)** | `$15.00` | `$0.35` | `$0.46` | `$0.00` | `$0.81` | `$14.19` | **94.60%** | PASS |
| **Research Lab (Monthly, 12 seats)** | `$199.00` | `$6.00` | `$6.07` | `$0.00` | `$12.07` | `$186.93` | **93.93%** | PASS |
| **Research Lab (Annual, Card)** | `$165.83` | `$6.00` | `$4.83` | `$0.00` | `$10.83` | `$155.00` | **93.47%** | PASS |
| **University Dept (Annual, PO/ACH)** | `$291.67` | `$18.00` | `$0.42` | `$8.33` | `$26.75` | `$264.92` | **90.83%** | PASS |
| **University Campus (Annual, PO/ACH)** | `$791.67` | `$70.00` | `$0.42` | `$25.00` | `$95.42` | `$696.25` | **87.95%** | PASS |

*Notes:*
1. *Researcher Pro Monthly Stripe fee:* `2.9% × $19.00 + $0.30 = $0.85`. *Annual:* `(2.9% × $180.00 + $0.30) / 12 = $0.46/mo`.
2. *Research Lab Variable Compute:* Modeled at `$0.50/active seat/mo × 12 seats = $6.00/mo` (includes batch FASTA & API calls).
3. *Institutional Compute:* Modeled at `$0.18/seat/mo` (Department, 100 seats) and `$0.14/seat/mo` (Campus, 500 seats) reflecting academic term concurrency (~50–60% peak active seats). Even if paid via credit card instead of PO/ACH, Department margin remains **88.06%** (`>= 85%`).
4. *Fixed Base Overhead at Production Scale:* `$20/mo` Vercel Pro + `$25/mo` Supabase Pro + `$30/mo` Cloud Run base + `$15/mo` domain/observability = **`$90/mo` (`$1,080/yr`)**.

---

## 3. 12-Month ARR Projections (Conservative / Base / Stretch)

### 3.1 Anchor Math: Path to `$75k+` ARR
HelixForge does not require massive consumer volume to reach meaningful scale. Just **5 University Department licenses + 15 Research Labs + 100 Researcher Pro accounts** generates **`$76,120` ARR** at standard monthly list rates (`$6,343` MRR):

| Segment | Accounts | Annualized Rate (Monthly List) | Segment ARR (List) | Annual Prepaid Cash Equivalent |
| :--- | :---: | :---: | :---: | :---: |
| **Researcher Pro** | 100 | `$228/yr` (`$19/mo`) | **`$22,800`** | `$18,000` (`$180/yr`) |
| **Research Lab** | 15 | `$2,388/yr` (`$199/mo`) | **`$35,820`** | `$29,850` (`$1,990/yr`) |
| **University Department** | 5 | `$3,500/yr` | **`$17,500`** | `$17,500` (`$3,500/yr`) |
| **Total (Base Anchor)** | **120 paid orgs/users** | — | **`$76,120 ARR`** | **`$65,350` (100% prepaid)** |

*(Adding just **1 University Campus-Wide license** at `$9,500/yr` lifts even the 100%-prepaid discounted case to `$74,850` ARR and the list-rate Base case to `$85,620` ARR.)*

### 3.2 12-Month Scenario Comparison

| Metric (Month 12 Run-Rate) | Conservative | **Base (Target)** | Stretch |
| :--- | :---: | :---: | :---: |
| **Academic Free MAUs** *(PLG funnel)* | 600 | **1,500** | 4,000 |
| **Researcher Pro Accounts** | 40 | **100** | 250 |
| **Research Lab Accounts** | 5 | **15** | 35 |
| **University Department Licenses** | 2 | **5** | 10 |
| **University Campus-Wide Licenses** | 0 | **0** | 3 |
| **Gross ARR (Monthly List Rate)** | **`$28,060`** | **`$76,120`** | **`$204,080`** |
| **Gross MRR (Month 12)** | `$2,338` | **`$6,343`** | `$17,007` |
| **ARR Floor (if 100% Annual Prepaid)** | `$24,150` | **`$65,350`** | `$178,150` |
| **Paid Tier Direct COGS (Annual)** | `$1,942` | **`$5,218`** | `$15,314` |
| **Free Tier PLG Hosting Subsidy (`$0.08/MAU`)** | `$576` | **`$1,440`** | `$3,840` |
| **Fixed Base Infra (`$90/mo`)** | `$1,080` | **`$1,080`** | `$1,080` |
| **Total Annual COGS & Hosting** | `$3,598` | **`$7,738`** | `$20,234` |
| **Annual Gross Profit (List ARR)** | **`$24,462`** | **`$68,382`** | **`$183,846`** |
| **Blended Gross Margin %** | **87.18%** | **89.84%** | **90.09%** |

*All three 12-month scenarios — even after absorbing 100% of Academic Free MAU hosting and fixed production infrastructure — maintain **87.2%–90.1% blended gross margin**, exceeding the Company HQ `>= 85%` target.*

### 3.3 Quarterly Ramp Milestones (Base Case)
- **Q1 (Months 1–3 — Pilot & PLG Launch):** Public production launch at `$0/mo` initial hosting tier; onboard 3–5 university pilot classes (Academic Free) + convert first 15 Researcher Pro & 2 Research Labs -> **`~$8,200 ARR`**.
- **Q2 (Months 4–6 — Lab Expansion & First Dept):** Convert 1 pilot department (`$3,500/yr`), reach 40 Pro + 6 Labs -> **`~$26,950 ARR`**.
- **Q3 (Months 7–9 — Academic Year Procurement):** Fall semester procurement push; 3 Departments + 10 Labs + 70 Pro -> **`~$50,340 ARR`**.
- **Q4 (Months 10–12 — Base Target):** 5 Departments + 15 Labs + 100 Pro -> **`$76,120 ARR`** (`$6,343 MRR`).

---

## 4. Go-To-Market Financial Controls & CEO Gate
1. **Zero Unapproved Spend:** Initial production deployment uses `$0/mo` free tiers (Vercel Hobby / Cloud Run free tier / Supabase free tier) until paid MRR exceeds `$500/mo`, at which point upgrading to paid Pro infra (`$90/mo`) stays self-funded with `> 82%` margin.
2. **Invoicing Workflow:** Institutional POs and annual lab deals will use `finance/INVOICE_TEMPLATE.md` and be logged as `PENDING` in `finance/LEDGER.csv` upon CEO approval.
3. **Approval Required:** Official pricing lock, public production deployment, and university pilot outreach are staged for CEO sign-off under **`DEC-006`** in `hq/DECISIONS.md`.
