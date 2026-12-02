"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Dna,
  FileSpreadsheet,
  FlaskConical,
  GitBranch,
  GitCompare,
  GraduationCap,
  Layers,
  Microscope,
  Scissors,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

const MODULES = [
  {
    icon: Dna,
    title: "Sequence Analyzer & 6-Frame ORFs",
    desc: "Auto-detect DNA, RNA, or Protein. Compute GC%, nearest-neighbor Tm, molecular weight, 6-frame translations, ORFs, restriction cut sites, and ProtParam physicochemical profiles.",
    badge: "BioPython Powered",
  },
  {
    icon: Microscope,
    title: "6-Frame Peptide-to-Gene Epitope Scanner",
    desc: "Map immunogenic peptides & epitopes (e.g. celiac Gli-D2 motifs) directly back to DNA across all 6 reading frames with configurable mismatch tolerance and exact codon coordinates.",
    badge: "Signature Engine",
  },
  {
    icon: GitCompare,
    title: "Multiple Sequence Alignment & SVG Figures",
    desc: "Global Needleman-Wunsch & local Smith-Waterman alignments, per-column conservation tracks, pairwise identity heatmaps, SNP tables, and 1-click 300 DPI vector SVG export.",
    badge: "Publication Ready",
  },
  {
    icon: Sparkles,
    title: "Host-Specific Codon Optimizer",
    desc: "Reverse-translate proteins for E. coli, Homo sapiens, S. cerevisiae, or Triticum aestivum with CAI estimation and automated restriction-site removal.",
    badge: "Synthetic Biology",
  },
  {
    icon: FlaskConical,
    title: "Thermodynamic PCR Primer Designer",
    desc: "Screen forward/reverse primer pairs using nearest-neighbor Tm, GC%, 3' GC-clamp scoring, and amplicon size constraints.",
    badge: "Wet-Lab Ready",
  },
  {
    icon: Atom,
    title: "Interactive 3D Protein Structure Viewer",
    desc: "Inspect live RCSB PDB crystal structures and AlphaFold DB models (CRISPR-Cas9, GFP, Insulin, Wheat Gliadin) right inside the browser via WebGL.",
    badge: "RCSB + AlphaFold",
  },
  {
    icon: GitBranch,
    title: "Phylogenetic Trees & Live NCBI/UniProt Fetch",
    desc: "Pull any GenBank or UniProt accession directly by ID and build Neighbor-Joining or UPGMA evolutionary trees with vector SVG & Newick (.nwk) export.",
    badge: "New in v2.0",
  },
  {
    icon: Scissors,
    title: "CRISPR-Cas9 / Cas12a & Interactive Plasmid Map",
    desc: "Design scored SpCas9 (NGG) & Cas12a (TTTV) guide RNAs with pX330 cloning oligos and visualize ORFs, restriction cuts, and cleavage pins on circular/linear maps.",
    badge: "New in v2.0",
  },
  {
    icon: Zap,
    title: "SNP Mutation Simulator & Hydropathy Charts",
    desc: "Simulate point mutations for instant HGVS silent/missense/nonsense & ProtParam shifts alongside interactive Kyte-Doolittle & Hopp-Woods epitope curves.",
    badge: "New in v2.0",
  },
];

const COMPARISON_ROWS = [
  { feature: "Zero-Install Browser Workbench", hf: "Yes (Instant)", snap: "Desktop Only", gene: "Desktop Only", bench: "Web (Enterprise)" },
  { feature: "6-Frame Peptide-to-Gene Epitope Scanner", hf: "Built-in (0–3 Mismatches)", snap: "No", gene: "Plugin Required", bench: "No" },
  { feature: "1-Click Publication SVG + BibTeX Methods", hf: "Built-in", snap: "Manual Export", gene: "Manual Export", bench: "No" },
  { feature: "Interactive 3D PDB & AlphaFold Viewer", hf: "Built-in WebGL", snap: "No", gene: "Basic", bench: "No" },
  { feature: "University Teaching Lab Onboarding", hf: "< 2 Minutes", snap: "IT License Keys", gene: "IT License Keys", bench: "Sales Cycle" },
  { feature: "Annual Cost per Researcher", hf: "$0 – $180 / yr", snap: "~$650 – $1,100 / yr", gene: "~$1,500+ / yr", bench: "Custom ($15k+)" },
];

export default function LandingPage() {
  const [annual, setAnnual] = useState(true);
  const [pilotOpen, setPilotOpen] = useState(false);
  const [pilotSubmitted, setPilotSubmitted] = useState(false);
  const [institution, setInstitution] = useState("");
  const [email, setEmail] = useState("");
  const [seats, setSeats] = useState("50");

  const handlePilotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPilotSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060b14]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-slate-950 font-black">
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">HelixForge</span>
              <span className="ml-2 text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                v2.0 Cloud
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a href="#modules" className="hover:text-white transition">Modules</a>
            <a href="#comparison" className="hover:text-white transition">Why HelixForge</a>
            <a href="#pricing" className="hover:text-white transition">Academic & Lab Pricing</a>
            <button onClick={() => setPilotOpen(true)} className="hover:text-cyan-300 transition">
              University Pilot
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setPilotOpen(true)}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-500/60 text-xs font-medium text-slate-200 transition"
            >
              Book Campus Pilot
            </button>
            <Link
              href="/workbench"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 text-xs font-bold shadow-lg shadow-cyan-500/20 transition"
            >
              Launch Workbench
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-20 border-b border-slate-800/60">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(34,211,238,0.14),_transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium mb-6">
              <GraduationCap className="w-3.5 h-3.5" />
              Built for University Departments, Research Labs & Molecular Biologists
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              The Cloud Bioinformatics Workbench{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-emerald-300 to-sky-400 bg-clip-text text-transparent">
                Researchers Actually Love
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-400 leading-relaxed">
              Replace \$1,500/seat legacy desktop apps and fragmented 1990s web scripts. Analyze DNA & proteins, scan
              epitopes across all 6 reading frames, align homologs, design PCR primers, inspect 3D PDB/AlphaFold
              structures, and export journal-ready SVG figures — right in your browser.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/workbench"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-bold text-sm shadow-xl shadow-cyan-500/20 transition"
              >
                Open Live Bioinformatics Workbench
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setPilotOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-700 bg-slate-900/70 hover:border-cyan-400/60 text-white font-semibold text-sm transition"
              >
                <Building2 className="w-4 h-4 text-cyan-400" />
                Start 30-Day Free University Pilot
              </button>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {[
              { value: "6-Frame", label: "Codon-Space Epitope Scanner" },
              { value: "300 DPI", label: "Vector SVG & BibTeX Export" },
              { value: "0 Install", label: "Instant Teaching Lab Rollout" },
              { value: "80% Less", label: "Cost vs Legacy Desktop Suites" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-800 bg-[#0b1220]/80 p-4 text-center"
              >
                <div className="text-2xl font-extrabold text-cyan-300 font-mono">{stat.value}</div>
                <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Modules Grid */}
      <section id="modules" className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            One Unified Platform for Every Molecular Workflow
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Backed by a high-speed FastAPI + BioPython scientific engine with preloaded real-world benchmarks including
            wheat <span className="font-mono text-cyan-300">Gli-D2</span> celiac epitopes, eGFP, and RCSB/AlphaFold 3D models.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-2xl border border-slate-800 bg-[#0b1220] p-6 hover:border-cyan-500/40 transition group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {mod.badge}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-white">{mod.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{mod.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Competitive Matrix */}
      <section id="comparison" className="py-20 border-y border-slate-800/70 bg-[#080f1c]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-white">Why Universities & Labs Switch to HelixForge</h2>
            <p className="mt-2 text-sm text-slate-400">
              Built to eliminate IT licensing friction for teaching labs while delivering reproducible, publication-grade outputs for PIs.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0b1220]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/70 text-xs uppercase tracking-wider text-slate-400">
                  <th className="p-4">Capability</th>
                  <th className="p-4 text-cyan-300 font-bold">HelixForge Cloud</th>
                  <th className="p-4">SnapGene</th>
                  <th className="p-4">Geneious Prime</th>
                  <th className="p-4">Benchling</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-900/40">
                    <td className="p-4 font-medium text-slate-200">{row.feature}</td>
                    <td className="p-4 font-semibold text-emerald-300">{row.hf}</td>
                    <td className="p-4 text-slate-400">{row.snap}</td>
                    <td className="p-4 text-slate-400">{row.gene}</td>
                    <td className="p-4 text-slate-400">{row.bench}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Transparent Academic, Lab & Campus Licensing
          </h2>
          <p className="mt-3 text-slate-400 text-sm">
            Start free today. Upgrade as your research group or university department scales. Procurement-ready PO & Net-30 invoicing supported.
          </p>

          <div className="mt-6 inline-flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setAnnual(false)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                !annual ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                annual ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"
              }`}
            >
              Annual (Save 20%)
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Tier 1 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b1220] p-6 flex flex-col">
            <h3 className="text-lg font-bold text-white">Academic Free</h3>
            <p className="text-xs text-slate-400 mt-1">For students & individual exploration</p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white">$0</span>
              <span className="text-xs text-slate-400">/ forever</span>
            </div>
            <ul className="mt-6 space-y-2.5 text-xs text-slate-300 flex-1">
              {[
                "DNA/RNA/Protein Sequence Analyzer",
                "6-Frame Translation & ORF Finder",
                "Exact Peptide-to-Gene Scanning",
                "Basic Alignment & 3D PDB Viewer",
                "Watermark-free FASTA exports",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/workbench"
              className="mt-6 w-full text-center py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition"
            >
              Start Free Now
            </Link>
          </div>

          {/* Tier 2 */}
          <div className="rounded-2xl border border-cyan-500/60 bg-gradient-to-b from-cyan-500/10 to-[#0b1220] p-6 flex flex-col relative shadow-xl shadow-cyan-500/10">
            <span className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-bold uppercase">
              Most Popular
            </span>
            <h3 className="text-lg font-bold text-white">Researcher Pro</h3>
            <p className="text-xs text-slate-400 mt-1">For PhDs, Postdocs & Principal Investigators</p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white">{annual ? "$15" : "$19"}</span>
              <span className="text-xs text-slate-400">/ month {annual && "(billed $180/yr)"}</span>
            </div>
            <ul className="mt-6 space-y-2.5 text-xs text-slate-200 flex-1">
              {[
                "Unlimited sequences & multi-FASTA",
                "Mismatch-tolerant Epitope Scanner (0–3 AA)",
                "PCR Primer Designer & Codon Optimizer",
                "300 DPI Publication SVG Figure Export",
                "Auto-generated Methods + BibTeX Citations",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/workbench"
              className="mt-6 w-full text-center py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold transition"
            >
              Try Pro in Workbench
            </Link>
          </div>

          {/* Tier 3 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b1220] p-6 flex flex-col">
            <h3 className="text-lg font-bold text-white">Research Lab</h3>
            <p className="text-xs text-slate-400 mt-1">Up to 12 seats for wet & dry labs</p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white">{annual ? "$166" : "$199"}</span>
              <span className="text-xs text-slate-400">/ month {annual && "($1,990/yr)"}</span>
            </div>
            <ul className="mt-6 space-y-2.5 text-xs text-slate-300 flex-1">
              {[
                "Everything in Researcher Pro (12 seats)",
                "Shared Lab Project Workspaces",
                "Batch Multi-FASTA & Epitope Pipelines",
                "REST API & Python SDK Access",
                "Priority Compute & Grant Invoice Support",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setPilotOpen(true)}
              className="mt-6 w-full text-center py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition"
            >
              Request Lab Quote
            </button>
          </div>

          {/* Tier 4 */}
          <div className="rounded-2xl border border-emerald-500/40 bg-[#0b1220] p-6 flex flex-col">
            <h3 className="text-lg font-bold text-white">University Campus</h3>
            <p className="text-xs text-slate-400 mt-1">Departments (100 seats) or Campus (500+)</p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-emerald-300">$3,500</span>
              <span className="text-xs text-slate-400">/ yr dept</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">$9,500/yr campus-wide (500 seats)</p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-300 flex-1">
              {[
                "Zero-install browser access for courses",
                "SAML / OIDC University SSO roadmap",
                "Prebuilt Teaching Lab Benchmark Datasets",
                "Private / On-Prem Docker Deployment Option",
                "Procurement-ready PO & Net-30 Billing",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setPilotOpen(true)}
              className="mt-6 w-full text-center py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition"
            >
              Start 30-Day Free Pilot
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-10 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-300 font-semibold">
            <Dna className="w-4 h-4 text-cyan-400" />
            HelixForge Cloud Bioinformatics Workbench · Powered by BioPython
          </div>
          <div className="flex items-center gap-5">
            <Link href="/workbench" className="hover:text-cyan-300 transition">Workbench</Link>
            <a href="https://github.com/yassine588/Protain_Dna" target="_blank" rel="noreferrer" className="hover:text-cyan-300 transition">
              GitHub Repository
            </a>
            <button onClick={() => setPilotOpen(true)} className="hover:text-cyan-300 transition">
              Academic Licensing
            </button>
          </div>
        </div>
      </footer>

      {/* University Pilot Modal */}
      {pilotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0b1220] p-6 relative shadow-2xl">
            <button
              onClick={() => {
                setPilotOpen(false);
                setPilotSubmitted(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {pilotSubmitted ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-xl font-bold text-white">Pilot Request Staged!</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Thank you, <span className="text-white font-semibold">{institution || "your department"}</span>. Your
                  30-day free pilot for <span className="text-cyan-300">{seats} seats</span> has been logged. Meanwhile,
                  you can explore the full platform immediately in the live Workbench.
                </p>
                <Link
                  href="/workbench"
                  className="inline-flex items-center gap-1.5 mt-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-bold"
                >
                  Open Live Workbench <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handlePilotSubmit} className="space-y-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-cyan-300">30-Day Academic Pilot</span>
                  <h3 className="text-xl font-bold text-white mt-1">Deploy HelixForge in Your Department</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Zero IT installation. Up to 50 researcher or student seats free for 30 days.
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">University / Research Institute</label>
                  <input
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g. Department of Molecular Biology"
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">Institutional Email (.edu / .ac / .org)</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prof.smith@university.edu"
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">Estimated Seats (Researchers + Students)</label>
                  <select
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="12">Research Lab (up to 12 seats)</option>
                    <option value="50">Department Pilot (up to 50 seats)</option>
                    <option value="100">Full Department (100 seats)</option>
                    <option value="500">Campus-Wide License (500+ seats)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20"
                >
                  Request Free 30-Day Pilot
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
