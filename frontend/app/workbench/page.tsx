"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  Atom,
  BookOpen,
  Check,
  CloudDownload,
  Copy,
  Dna,
  Download,
  FlaskConical,
  GitBranch,
  GitCompare,
  Home,
  Microscope,
  Play,
  Scissors,
  Sparkles,
  Upload,
  X,
  Zap,
} from "lucide-react";
import GenePlasmidMap from "@/components/GenePlasmidMap";
import HydropathyChart from "@/components/HydropathyChart";
import Protein3DViewer from "@/components/Protein3DViewer";
import {
  analyzeSequence,
  buildPhylogeneticTree,
  checkHealth,
  computeProteinProfiles,
  designCrisprGuides,
  designPrimers,
  exportMethods,
  fetchExternalSequence,
  fetchPresets,
  optimizeCodons,
  runAlignment,
  scanPeptides,
  simulateMutation,
} from "@/lib/api";

type TabId =
  | "analyze"
  | "peptide"
  | "align"
  | "phylo"
  | "crispr"
  | "mutation"
  | "codon"
  | "primers"
  | "structure";

const BASE_COLORS: Record<string, string> = {
  A: "bg-rose-500/80 text-white",
  T: "bg-amber-400/85 text-slate-950",
  U: "bg-amber-400/85 text-slate-950",
  G: "bg-emerald-500/80 text-slate-950",
  C: "bg-sky-500/80 text-white",
  "-": "bg-slate-800 text-slate-500",
};

const FALLBACK_GLI_D2 = `>Gli-D2 Wheat Alpha-Gliadin Gene (Protain_Dna Benchmark)
ATGAATATCCAGGTCGACCCTAGCAGCCAAGTACAATGGCCGCAACAACAACCATTCCTGCAGCCTCACC
AACCATTCTCCCAGCAACCACAACAAATATTTCCCCAACCCCAACAAACATTCCCCCATCAACCACAACA
ACAATTTCCCCAGCCTCAGCAACCACAACAACAATTTCTCCAGCCCCGACAACCATTCCCCCAACAACCA
CAACAACCATATCCCCAGCAACCACAACAACCGTTCCCTCAGACTCAACAACCCCAACAACCATTTCCCC
AGTCCAAGCAACCACAACAACCTTTTCCCCAGCCCCAACAACCGCAACAATCATTCCCCCAACAACAACC
ATCATTGATTCAACAATCTCTACAACAACAGTTGAACCCGTGCAAGAATTTCCTCTTGCAGCAATGCAAA
CCTGTGTCCTTGGTGTCATCCCTCTGGTCAATCATCTTGCCACCAAGCGATTGCCAGGTGATGCGGCAAC
AATGTTGTCAACAACTAGCACAAATTCCTCAGCAACTCCAGTGTGCAGCCATCCATAGCGTCGTGCATTC
CATCATCATGCAGCAAGAACAACAAGAACAACTACAGGGTGTGCAAATCCTGGTGCCACTGTCTCAACAG
CAACAGGTGGGTCAAGGTATTCTCGTCCAGGGTCAAGGCATCATCCAACCTCAACAACCAACTCAATTGG
AGGTGATCAGGTCATTGGTGTTGCAAACTCTTCCAACCATGTGCAACGTGTATGTCCCACCTTACTGCTC
CACCTTCAGGGCACCATTTGCTAGCATAGTCGCGGGCATTGGTGGCCAATATCGATGA`;

const FALLBACK_EPITOPES = `TQQPQQPFPQ
SQQPQQPFPQPQ
QAFPQQPQQPFPQ
PQPQQPFPQ
QQPQQPFPQ`;

export default function WorkbenchPage() {
  const [activeTab, setActiveTab] = useState<TabId>("analyze");
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [presets, setPresets] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live NCBI / UniProt Fetch Bar
  const [fetchAcc, setFetchAcc] = useState("");
  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchStatus, setFetchStatus] = useState<string | null>(null);

  // Module 1: Sequence Analyzer
  const [seqInput, setSeqInput] = useState(FALLBACK_GLI_D2);
  const [seqResult, setSeqResult] = useState<any>(null);

  // Module 2: Peptide Scanner
  const [pepDna, setPepDna] = useState(FALLBACK_GLI_D2);
  const [pepList, setPepList] = useState(FALLBACK_EPITOPES);
  const [maxMismatches, setMaxMismatches] = useState(1);
  const [revStrand, setRevStrand] = useState(true);
  const [pepResult, setPepResult] = useState<any>(null);

  // Module 3: Alignment
  const [alnInput, setAlnInput] = useState("");
  const [alnMode, setAlnMode] = useState<"global" | "local">("global");
  const [alnResult, setAlnResult] = useState<any>(null);

  // Module 4 (V2): Phylogenetics
  const [phyloInput, setPhyloInput] = useState("");
  const [phyloMethod, setPhyloMethod] = useState<"nj" | "upgma">("nj");
  const [phyloResult, setPhyloResult] = useState<any>(null);

  // Module 5 (V2): CRISPR-Cas9 / Cas12a Designer
  const [crisprDna, setCrisprDna] = useState(FALLBACK_GLI_D2);
  const [nuclease, setNuclease] = useState<"spcas9" | "cas12a">("spcas9");
  const [crisprResult, setCrisprResult] = useState<any>(null);
  const [crisprSeqMeta, setCrisprSeqMeta] = useState<any>(null);

  // Module 6 (V2): Mutation Simulator & Protein Hydropathy/Antigenicity
  const [mutDna, setMutDna] = useState(FALLBACK_GLI_D2);
  const [mutPos, setMutPos] = useState(40);
  const [mutBase, setMutBase] = useState<"A" | "T" | "G" | "C">("G");
  const [mutResult, setMutResult] = useState<any>(null);
  const [profileWindow, setProfileWindow] = useState(9);
  const [profileResult, setProfileResult] = useState<any>(null);

  // Module 7: Codon Optimizer
  const [codonProt, setCodonProt] = useState(
    "MALWMRLLPLLALLALWGPDPAAAFVNQHLCGSHLVEALYLVCGERGFFYTPKTRREAEDLQVGQVELGG"
  );
  const [organism, setOrganism] = useState<"e_coli" | "human" | "yeast" | "wheat">("e_coli");
  const [codonResult, setCodonResult] = useState<any>(null);

  // Module 8: PCR Primers
  const [primerDna, setPrimerDna] = useState(FALLBACK_GLI_D2);
  const [targetTm, setTargetTm] = useState(60);
  const [primerResult, setPrimerResult] = useState<any>(null);

  // Academic Methods Export Modal
  const [methodsOpen, setMethodsOpen] = useState(false);
  const [methodsData, setMethodsData] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    checkHealth().then(setApiOnline);
    fetchPresets()
      .then((data) => {
        setPresets(data);
        if (data?.benchmarks?.gliadin_homologs?.fasta) {
          setAlnInput(data.benchmarks.gliadin_homologs.fasta);
          setPhyloInput(data.benchmarks.gliadin_homologs.fasta);
        }
      })
      .catch(() => {});
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result || ""));
    reader.readAsText(file);
  };

  const handleLiveFetch = async () => {
    if (!fetchAcc.trim()) return;
    setFetchLoading(true);
    setError(null);
    setFetchStatus(null);
    try {
      const res = await fetchExternalSequence({ accession: fetchAcc.trim(), source: "auto" });
      setSeqInput(res.fasta);
      if (res.detected_type === "dna") {
        setPepDna(res.fasta);
        setCrisprDna(res.fasta);
        setMutDna(res.fasta);
        setPrimerDna(res.fasta);
      } else {
        setCodonProt(res.fasta);
      }
      setFetchStatus(`Loaded ${res.id} (${res.length} ${res.detected_type === "protein" ? "aa" : "bp"}) from ${res.source.toUpperCase()}`);
      setActiveTab("analyze");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setFetchLoading(false);
    }
  };

  const runAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeSequence({ sequence: seqInput });
      setSeqResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runPeptideScan = async () => {
    setLoading(true);
    setError(null);
    try {
      const peptides = pepList
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await scanPeptides({
        dna_fasta: pepDna,
        peptides,
        max_mismatches: maxMismatches,
        search_reverse_strand: revStrand,
      });
      setPepResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runMsa = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await runAlignment({ fasta: alnInput, mode: alnMode });
      setAlnResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runPhylo = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await buildPhylogeneticTree({ fasta: phyloInput, method: phyloMethod });
      setPhyloResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runCrispr = async () => {
    setLoading(true);
    setError(null);
    try {
      const [guidesRes, metaRes] = await Promise.all([
        designCrisprGuides({ dna: crisprDna, nuclease, top_n: 20 }),
        analyzeSequence({ sequence: crisprDna, seq_type: "dna" }),
      ]);
      setCrisprResult(guidesRes);
      setCrisprSeqMeta(metaRes);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runMutationAndProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const [mRes, pRes] = await Promise.all([
        simulateMutation({ dna: mutDna, position: mutPos, new_base: mutBase }),
        computeProteinProfiles({ sequence: mutDna, window_size: profileWindow }),
      ]);
      setMutResult(mRes);
      setProfileResult(pRes);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runCodon = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await optimizeCodons({ protein: codonProt, organism });
      setCodonResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runPrimers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await designPrimers({ dna: primerDna, target_tm: targetTm });
      setPrimerResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const openMethodsExport = async () => {
    setMethodsOpen(true);
    const mapType: Record<TabId, any> = {
      analyze: "sequence_analysis",
      peptide: "peptide_mapping",
      align: "alignment",
      phylo: "phylogenetics",
      crispr: "crispr_design",
      mutation: "mutation_simulation",
      codon: "codon_optimization",
      primers: "primer_design",
      structure: "sequence_analysis",
    };
    try {
      const res = await exportMethods({
        project_title: "HelixForge Molecular Analysis Study",
        workflow_type: mapType[activeTab],
        sequence_count: activeTab === "align" || activeTab === "phylo" ? 4 : 1,
        parameters: { module: activeTab, engine: "BioPython + HelixForge v2.0" },
        journal_style: "nature",
      });
      setMethodsData(res);
    } catch {
      setMethodsData({
        methods_paragraph:
          "Computational sequence analysis was performed using HelixForge Cloud Bioinformatics Workbench v2.0 (BioPython engine).",
        bibtex: "@software{helixforge2026, title={HelixForge Cloud Bioinformatics Workbench}, year={2026}}",
      });
    }
  };

  const downloadText = (filename: string, content: string, mime = "text/plain") => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPeptideCsv = () => {
    if (!pepResult?.hits?.length) return;
    const header = "Target,QueryPeptide,MatchedPeptide,Strand,Frame,Start_bp,End_bp,Mismatches,Identity_pct,MatchedDNA\n";
    const rows = pepResult.hits
      .map(
        (h: any) =>
          `${h.target_id},${h.peptide},${h.matched_peptide},${h.strand},${h.frame},${h.start_bp},${h.end_bp},${h.mismatches},${h.identity_pct},${h.matched_dna}`
      )
      .join("\n");
    downloadText("helixforge_peptide_hits.csv", header + rows, "text/csv");
  };

  const exportCrisprCsv = () => {
    if (!crisprResult?.guides?.length) return;
    const header = "Spacer_20nt,PAM,Strand,Start_bp,End_bp,Cut_bp,GC_pct,Efficiency_Score,Oligo_Top,Oligo_Bottom,Warnings\n";
    const rows = crisprResult.guides
      .map(
        (g: any) =>
          `${g.spacer},${g.pam},${g.strand},${g.start_bp},${g.end_bp},${g.cut_position_bp},${g.gc_pct},${g.efficiency_score},${g.oligo_top},${g.oligo_bottom},"${(g.warnings || []).join("; ")}"`
      )
      .join("\n");
    downloadText(`helixforge_${nuclease}_guides.csv`, header + rows, "text/csv");
  };

  const navItems: { id: TabId; label: string; icon: any; sub: string; v2?: boolean }[] = [
    { id: "analyze", label: "Sequence & Plasmid Map", icon: Dna, sub: "ORFs, Tm, ProtParam, Map" },
    { id: "peptide", label: "Peptide-to-Gene Scanner", icon: Microscope, sub: "6-Frame Epitope Mapping" },
    { id: "align", label: "Alignment & SVG Figure", icon: GitCompare, sub: "MSA, Conservation, SNPs" },
    { id: "phylo", label: "Phylogenetic Trees", icon: GitBranch, sub: "NJ / UPGMA + Newick SVG", v2: true },
    { id: "crispr", label: "CRISPR sgRNA Designer", icon: Scissors, sub: "SpCas9 / Cas12a + Map", v2: true },
    { id: "mutation", label: "SNP & Hydropathy Lab", icon: Zap, sub: "Mutation Impact + Charts", v2: true },
    { id: "codon", label: "Codon Optimizer", icon: Sparkles, sub: "Host Expression & CAI" },
    { id: "primers", label: "PCR Primer Designer", icon: FlaskConical, sub: "Tm, GC Clamp, Amplicons" },
    { id: "structure", label: "3D Protein Viewer", icon: Atom, sub: "RCSB PDB & AlphaFold" },
  ];

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100 flex flex-col">
      {/* Top Workbench Header */}
      <header className="h-14 border-b border-slate-800 bg-[#080f1c] px-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-slate-950">
              <Dna className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm text-white">HelixForge</span>
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-xs font-mono text-cyan-300">Workbench v2.0</span>
        </div>

        {/* Live NCBI / UniProt Fetch Bar */}
        <div className="hidden md:flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
          <CloudDownload className="w-3.5 h-3.5 text-cyan-400" />
          <input
            type="text"
            value={fetchAcc}
            onChange={(e) => setFetchAcc(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLiveFetch()}
            placeholder="Fetch NCBI / UniProt (e.g. HQ631427, P04725)"
            className="bg-transparent text-xs font-mono text-white placeholder:text-slate-500 w-64 focus:outline-none"
          />
          <button
            onClick={handleLiveFetch}
            disabled={fetchLoading}
            className="px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-[11px] font-semibold"
          >
            {fetchLoading ? "..." : "Fetch"}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border ${
              apiOnline
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-amber-500/10 border-amber-500/30 text-amber-300"
            }`}
          >
            <Activity className="w-3 h-3" />
            {apiOnline === null ? "Checking..." : apiOnline ? "Engine Online" : "Start API :8000"}
          </div>
          <button
            onClick={openMethodsExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            Cite
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
          >
            <Home className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#080f1c] p-3 space-y-1 shrink-0">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 px-2 pt-1 pb-1.5">
            9 Scientific Modules
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setError(null);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl flex items-start gap-2.5 transition ${
                  active
                    ? "bg-cyan-500/15 border border-cyan-500/40 text-white"
                    : "border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                }`}
              >
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? "text-cyan-400" : "text-slate-500"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold truncate">{item.label}</span>
                    {item.v2 && (
                      <span className="text-[9px] font-mono px-1 rounded bg-emerald-500/20 text-emerald-300">NEW</span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{item.sub}</div>
                </div>
              </button>
            );
          })}

          {/* Quick Benchmarks */}
          <div className="pt-4">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 px-2 pb-1.5">
              Load Benchmark Dataset
            </div>
            <div className="space-y-1.5">
              <button
                onClick={() => {
                  const seq = presets?.benchmarks?.gli_d2_dna?.sequence || FALLBACK_GLI_D2;
                  setSeqInput(seq);
                  setPepDna(seq);
                  setCrisprDna(seq);
                  setMutDna(seq);
                  setPrimerDna(seq);
                  setActiveTab("peptide");
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300"
              >
                🌾 Wheat <span className="font-mono text-cyan-300">Gli-D2</span> Celiac Epitopes
              </button>
              <button
                onClick={() => {
                  if (presets?.benchmarks?.gfp_cds?.sequence) {
                    const seq = presets.benchmarks.gfp_cds.sequence;
                    setSeqInput(seq);
                    setCrisprDna(seq);
                    setMutDna(seq);
                    setPrimerDna(seq);
                    setActiveTab("crispr");
                  }
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300"
              >
                ✂️ eGFP CDS (CRISPR & Map)
              </button>
              <button
                onClick={() => {
                  if (presets?.benchmarks?.gliadin_homologs?.fasta) {
                    setAlnInput(presets.benchmarks.gliadin_homologs.fasta);
                    setPhyloInput(presets.benchmarks.gliadin_homologs.fasta);
                    setActiveTab("phylo");
                  }
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300"
              >
                🌳 4 GenBank Gliadins (Tree)
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-5">
          {fetchStatus && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200 flex items-center justify-between">
              <span>{fetchStatus}</span>
              <button onClick={() => setFetchStatus(null)} className="text-emerald-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="text-rose-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: SEQUENCE ANALYZER + GENE/PLASMID MAP */}
          {activeTab === "analyze" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">Sequence Analyzer, ORFs & Interactive Plasmid Map</h1>
                  <p className="text-xs text-slate-400">
                    Paste DNA/RNA/Protein, upload FASTA, or fetch live from NCBI/UniProt above.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200">
                    <Upload className="w-3.5 h-3.5" />
                    Upload FASTA
                    <input type="file" accept=".fasta,.fa,.txt" className="hidden" onChange={(e) => handleFileUpload(e, setSeqInput)} />
                  </label>
                  <button
                    onClick={runAnalyze}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {loading ? "Analyzing..." : "Run Analysis"}
                  </button>
                </div>
              </div>

              <textarea
                rows={5}
                value={seqInput}
                onChange={(e) => setSeqInput(e.target.value)}
                className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500"
              />

              {seqResult && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-3.5">
                      <div className="text-[11px] text-slate-400">Type</div>
                      <div className="text-lg font-bold font-mono uppercase text-cyan-300 mt-1">{seqResult.detected_type}</div>
                    </div>
                    <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-3.5">
                      <div className="text-[11px] text-slate-400">Length</div>
                      <div className="text-lg font-bold font-mono text-white mt-1">
                        {seqResult.length} {seqResult.detected_type === "protein" ? "aa" : "bp"}
                      </div>
                    </div>
                    {seqResult.gc_content_pct !== undefined && (
                      <>
                        <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-3.5">
                          <div className="text-[11px] text-slate-400">GC Content</div>
                          <div className="text-lg font-bold font-mono text-emerald-300 mt-1">{seqResult.gc_content_pct}%</div>
                        </div>
                        <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-3.5">
                          <div className="text-[11px] text-slate-400">Melting Temp (Tm)</div>
                          <div className="text-lg font-bold font-mono text-amber-300 mt-1">{seqResult.melting_temp_c} °C</div>
                        </div>
                        <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-3.5">
                          <div className="text-[11px] text-slate-400">dsDNA MW</div>
                          <div className="text-lg font-bold font-mono text-sky-300 mt-1">{seqResult.molecular_weight_dsdna_kda} kDa</div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Interactive Circular / Linear Plasmid Map */}
                  {seqResult.detected_type !== "protein" && (
                    <GenePlasmidMap
                      title={seqResult.id}
                      lengthBp={seqResult.length}
                      orfs={seqResult.orfs || []}
                      restrictionSites={seqResult.restriction_sites || []}
                    />
                  )}

                  {/* ProtParam */}
                  {(seqResult.primary_protein_properties || seqResult.protein_properties) && (
                    <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-4">
                      <h3 className="text-sm font-semibold text-white mb-3">ProtParam Physicochemical Profile</h3>
                      {(() => {
                        const pp = seqResult.primary_protein_properties || seqResult.protein_properties;
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                              <div className="text-slate-400">Mol. Weight</div>
                              <div className="font-mono font-bold text-white mt-0.5">{pp.molecular_weight_kda} kDa</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                              <div className="text-slate-400">Isoelectric Point</div>
                              <div className="font-mono font-bold text-cyan-300 mt-0.5">pI {pp.isoelectric_point}</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                              <div className="text-slate-400">GRAVY</div>
                              <div className="font-mono font-bold text-white mt-0.5">{pp.gravy_hydropathy}</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                              <div className="text-slate-400">Stability</div>
                              <div className={`font-mono font-bold mt-0.5 ${pp.stability_class === "Stable" ? "text-emerald-300" : "text-amber-300"}`}>
                                {pp.stability_class} ({pp.instability_index})
                              </div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                              <div className="text-slate-400">Net Charge (7.4)</div>
                              <div className="font-mono font-bold text-white mt-0.5">{pp.charge_at_ph7_4}</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                              <div className="text-slate-400">Helix / Turn / Sheet</div>
                              <div className="font-mono font-bold text-sky-300 mt-0.5">
                                {pp.secondary_structure?.helix_pct}% / {pp.secondary_structure?.turn_pct}% / {pp.secondary_structure?.sheet_pct}%
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PEPTIDE-TO-GENE EPITOPE SCANNER */}
          {activeTab === "peptide" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">6-Frame Peptide-to-Gene Epitope Scanner</h1>
                  <p className="text-xs text-slate-400">
                    Map immunogenic peptides back to DNA across all 6 reading frames with configurable mismatch tolerance.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {pepResult?.hits?.length > 0 && (
                    <button onClick={exportPeptideCsv} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200">
                      <Download className="w-3.5 h-3.5" /> Export CSV
                    </button>
                  )}
                  <button onClick={runPeptideScan} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold">
                    <Play className="w-3.5 h-3.5" /> {loading ? "Scanning..." : "Scan All 6 Frames"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 space-y-1.5">
                  <label className="text-xs text-slate-400 font-medium">Target DNA / Multi-FASTA</label>
                  <textarea rows={6} value={pepDna} onChange={(e) => setPepDna(e.target.value)} className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500" />
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-medium">Peptides / Epitopes (one per line)</label>
                    <textarea rows={4} value={pepList} onChange={(e) => setPepList(e.target.value)} className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3 text-xs font-mono text-emerald-200 focus:outline-none focus:border-cyan-500" />
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-[#0b1220] border border-slate-800 p-3 text-xs">
                    <label className="text-slate-300">Max Mismatches: <b className="text-cyan-300">{maxMismatches} AA</b></label>
                    <input type="range" min={0} max={3} value={maxMismatches} onChange={(e) => setMaxMismatches(Number(e.target.value))} className="w-24 accent-cyan-400" />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={revStrand} onChange={(e) => setRevStrand(e.target.checked)} className="accent-cyan-400" />
                    Include reverse-complement strand (-1, -2, -3)
                  </label>
                </div>
              </div>

              {pepResult && (
                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0b1220]">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-3">Target</th>
                        <th className="p-3">Query Epitope</th>
                        <th className="p-3">Matched AA</th>
                        <th className="p-3">Frame</th>
                        <th className="p-3">Coords (bp)</th>
                        <th className="p-3">Identity</th>
                        <th className="p-3">Matched Codons</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {pepResult.hits.map((h: any, idx: number) => (
                        <tr key={idx} className="hover:bg-slate-900/40">
                          <td className="p-3 text-slate-300">{h.target_id}</td>
                          <td className="p-3 text-cyan-300 font-bold">{h.peptide}</td>
                          <td className="p-3 text-emerald-300">{h.matched_peptide}</td>
                          <td className="p-3">{h.frame}</td>
                          <td className="p-3">{h.start_bp}–{h.end_bp}</td>
                          <td className="p-3">
                            <span className={`px-1.5 py-0.5 rounded ${h.mismatches === 0 ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                              {h.identity_pct}%
                            </span>
                          </td>
                          <td className="p-3 text-slate-400 max-w-xs truncate">{h.matched_dna}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MULTIPLE SEQUENCE ALIGNMENT */}
          {activeTab === "align" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">Multiple Sequence Alignment & Publication Figures</h1>
                  <p className="text-xs text-slate-400">Align 2+ FASTA homologs and export 300 DPI scalable SVG figures.</p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={alnMode} onChange={(e) => setAlnMode(e.target.value as any)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                    <option value="global">Global (Needleman-Wunsch)</option>
                    <option value="local">Local (Smith-Waterman)</option>
                  </select>
                  {alnResult?.publication_svg && (
                    <button onClick={() => downloadText("helixforge_alignment.svg", alnResult.publication_svg, "image/svg+xml")} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold">
                      <Download className="w-3.5 h-3.5" /> Export SVG
                    </button>
                  )}
                  <button onClick={runMsa} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold">
                    <Play className="w-3.5 h-3.5" /> {loading ? "Aligning..." : "Run Alignment"}
                  </button>
                </div>
              </div>

              <textarea rows={6} value={alnInput} onChange={(e) => setAlnInput(e.target.value)} className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500" />

              {alnResult && (
                <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-4 overflow-x-auto space-y-3">
                  <div className="text-xs text-slate-300">
                    <b>{alnResult.sequence_count}</b> sequences · <b>{alnResult.alignment_length} bp</b> · Mean Conservation <b className="text-emerald-300">{alnResult.average_conservation_pct}%</b> · SNPs <b className="text-amber-300">{alnResult.variable_site_count}</b>
                  </div>
                  <div className="space-y-1 font-mono text-[11px] min-w-max">
                    {alnResult.aligned_records.map((rec: any) => (
                      <div key={rec.id} className="flex items-center gap-2">
                        <span className="w-24 shrink-0 text-slate-300 font-bold truncate">{rec.id}</span>
                        <div className="flex gap-px">
                          {rec.aligned_seq.slice(0, 150).split("").map((ch: string, idx: number) => (
                            <span key={idx} className={`w-4 h-5 flex items-center justify-center rounded-[2px] font-bold ${BASE_COLORS[ch.toUpperCase()] || "bg-slate-700 text-white"}`}>
                              {ch}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4 (V2): PHYLOGENETIC TREE BUILDER */}
          {activeTab === "phylo" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">Phylogenetic Tree Builder (NJ & UPGMA)</h1>
                  <p className="text-xs text-slate-400">
                    Construct evolutionary trees from 3+ FASTA homologs with BioPython DistanceTreeConstructor, SVG phylogram, and Newick export.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={phyloMethod} onChange={(e) => setPhyloMethod(e.target.value as any)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                    <option value="nj">Neighbor-Joining (NJ)</option>
                    <option value="upgma">UPGMA (Ultrametric)</option>
                  </select>
                  {phyloResult && (
                    <>
                      <button onClick={() => downloadText("helixforge_tree.nwk", phyloResult.newick)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
                        <Download className="w-3.5 h-3.5" /> Newick (.nwk)
                      </button>
                      <button onClick={() => downloadText("helixforge_phylogram.svg", phyloResult.tree_svg, "image/svg+xml")} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold">
                        <Download className="w-3.5 h-3.5" /> Tree SVG
                      </button>
                    </>
                  )}
                  <button onClick={runPhylo} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold">
                    <Play className="w-3.5 h-3.5" /> {loading ? "Building Tree..." : "Build Tree"}
                  </button>
                </div>
              </div>

              <textarea rows={6} value={phyloInput} onChange={(e) => setPhyloInput(e.target.value)} placeholder="Paste 3+ homologous sequences in FASTA format" className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500" />

              {phyloResult && (
                <div className="space-y-4">
                  <div
                    className="rounded-xl border border-slate-800 bg-[#0b1220] p-4 overflow-x-auto flex justify-center"
                    dangerouslySetInnerHTML={{ __html: phyloResult.tree_svg }}
                  />
                  <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4 space-y-2">
                    <div className="text-xs font-semibold text-slate-300">Newick Tree String (FigTree / iTOL / MEGA compatible)</div>
                    <pre className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-emerald-300 overflow-x-auto">{phyloResult.newick}</pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5 (V2): CRISPR-CAS9 / CAS12A GUIDE RNA DESIGNER */}
          {activeTab === "crispr" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">CRISPR-Cas9 & Cas12a Guide RNA (sgRNA) Designer</h1>
                  <p className="text-xs text-slate-400">
                    Scan both strands for PAM sites, score on-target efficiency (GC%, Doench heuristics, Pol III poly-T check), visualize cuts, and generate cloning oligos.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={nuclease} onChange={(e) => setNuclease(e.target.value as any)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                    <option value="spcas9">SpCas9 (PAM: NGG)</option>
                    <option value="cas12a">Cas12a / Cpf1 (PAM: TTTV)</option>
                  </select>
                  {crisprResult?.guides?.length > 0 && (
                    <button onClick={exportCrisprCsv} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
                      <Download className="w-3.5 h-3.5" /> Export Oligos CSV
                    </button>
                  )}
                  <button onClick={runCrispr} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold">
                    <Play className="w-3.5 h-3.5" /> {loading ? "Designing..." : "Design sgRNAs"}
                  </button>
                </div>
              </div>

              <textarea rows={4} value={crisprDna} onChange={(e) => setCrisprDna(e.target.value)} className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500" />

              {crisprResult && (
                <div className="space-y-5">
                  {crisprSeqMeta && (
                    <GenePlasmidMap
                      title={`${crisprResult.target_id} (${nuclease.toUpperCase()})`}
                      lengthBp={crisprResult.sequence_length_bp}
                      orfs={crisprSeqMeta.orfs || []}
                      restrictionSites={crisprSeqMeta.restriction_sites || []}
                      crisprGuides={crisprResult.guides || []}
                    />
                  )}

                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0b1220]">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="p-3">Rank</th>
                          <th className="p-3">20-nt Protospacer</th>
                          <th className="p-3">PAM</th>
                          <th className="p-3">Strand / Cut</th>
                          <th className="p-3">GC%</th>
                          <th className="p-3">Efficiency</th>
                          <th className="p-3">Cloning Oligo (Top 5&apos;→3&apos;)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {crisprResult.guides.map((g: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-900/40">
                            <td className="p-3 text-slate-400">#{idx + 1}</td>
                            <td className="p-3 text-cyan-300 font-bold">{g.spacer}</td>
                            <td className="p-3 text-rose-300 font-bold">{g.pam}</td>
                            <td className="p-3">{g.strand} @ {g.cut_position_bp} bp</td>
                            <td className="p-3">{g.gc_pct}%</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded font-bold ${g.efficiency_score >= 80 ? "bg-emerald-500/20 text-emerald-300" : g.efficiency_score >= 60 ? "bg-cyan-500/20 text-cyan-300" : "bg-amber-500/20 text-amber-300"}`}>
                                {g.efficiency_score}
                              </span>
                            </td>
                            <td className="p-3 text-slate-300">{g.oligo_top}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6 (V2): SNP MUTATION SIMULATOR & HYDROPATHY/ANTIGENICITY LAB */}
          {activeTab === "mutation" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">SNP Mutation Impact Simulator & Hydropathy / Antigenicity Lab</h1>
                  <p className="text-xs text-slate-400">
                    Introduce point mutations to evaluate silent/missense/nonsense & ProtParam shifts, plus plot Kyte-Doolittle hydropathy & surface epitopes.
                  </p>
                </div>
                <button onClick={runMutationAndProfile} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold">
                  <Play className="w-3.5 h-3.5" /> {loading ? "Simulating..." : "Simulate SNP & Plot Profiles"}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <textarea rows={4} value={mutDna} onChange={(e) => setMutDna(e.target.value)} className="lg:col-span-2 w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500" />
                <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Mutation Position (bp):</label>
                    <input type="number" min={1} value={mutPos} onChange={(e) => setMutPos(Number(e.target.value))} className="w-24 bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-white" />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Mutant Base:</label>
                    <div className="flex gap-1.5">
                      {(["A", "T", "G", "C"] as const).map((b) => (
                        <button key={b} onClick={() => setMutBase(b)} className={`w-7 h-7 rounded font-mono font-bold ${mutBase === b ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-300"}`}>
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Profile Window: <b className="text-cyan-300">{profileWindow} aa</b></label>
                    <input type="range" min={5} max={19} step={2} value={profileWindow} onChange={(e) => setProfileWindow(Number(e.target.value))} className="w-24 accent-cyan-400" />
                  </div>
                </div>
              </div>

              {mutResult && (
                <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 font-mono">
                      <span className="text-base font-bold text-cyan-300">{mutResult.hgvs_dna}</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-base font-bold text-emerald-300">{mutResult.hgvs_protein}</span>
                      <span className="text-xs text-slate-400">({mutResult.wt_codon} → {mutResult.mut_codon})</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${mutResult.severity === "high" ? "bg-rose-500/20 text-rose-300" : mutResult.severity === "moderate" ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                      {mutResult.consequence}
                    </span>
                  </div>
                  {mutResult.deltas && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-slate-400 font-sans">Δ Mol. Weight</div>
                        <div className="font-bold text-white mt-0.5">{mutResult.deltas.delta_mw_da} Da</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-slate-400 font-sans">Δ Isoelectric Pt</div>
                        <div className="font-bold text-cyan-300 mt-0.5">{mutResult.deltas.delta_pi}</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-slate-400 font-sans">Δ GRAVY</div>
                        <div className="font-bold text-white mt-0.5">{mutResult.deltas.delta_gravy}</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-slate-400 font-sans">Δ Instability</div>
                        <div className="font-bold text-amber-300 mt-0.5">{mutResult.deltas.delta_instability}</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-slate-400 font-sans">Δ Charge (7.4)</div>
                        <div className="font-bold text-emerald-300 mt-0.5">{mutResult.deltas.delta_charge_ph7_4}</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {profileResult && <HydropathyChart title={profileResult.id} points={profileResult.points} />}
            </div>
          )}

          {/* TAB 7: CODON OPTIMIZER */}
          {activeTab === "codon" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">Host-Specific Codon Optimizer</h1>
                  <p className="text-xs text-slate-400">Reverse-translate proteins for optimal expression with restriction-site avoidance.</p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={organism} onChange={(e) => setOrganism(e.target.value as any)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
                    <option value="e_coli">Escherichia coli</option>
                    <option value="human">Homo sapiens</option>
                    <option value="yeast">Saccharomyces cerevisiae</option>
                    <option value="wheat">Triticum aestivum (Wheat)</option>
                  </select>
                  <button onClick={runCodon} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold">
                    <Play className="w-3.5 h-3.5" /> Optimize Codons
                  </button>
                </div>
              </div>
              <textarea rows={4} value={codonProt} onChange={(e) => setCodonProt(e.target.value)} className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3.5 text-xs font-mono text-emerald-200 focus:outline-none focus:border-cyan-500" />
              {codonResult && (
                <div className="rounded-xl bg-[#0b1220] border border-slate-800 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between text-xs font-mono">
                    <span>Length: <b>{codonResult.dna_length_bp} bp</b> · GC: <b className="text-cyan-300">{codonResult.gc_content_pct}%</b> · CAI: <b className="text-emerald-300">{codonResult.cai_estimate}</b></span>
                    <button onClick={() => downloadText(`optimized_${codonResult.organism}.fasta`, `>Optimized_${codonResult.organism}\n${codonResult.optimized_dna}\n`)} className="text-cyan-300 hover:underline flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> FASTA
                    </button>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-cyan-200 break-all">{codonResult.optimized_dna}</div>
                </div>
              )}
            </div>
          )}

          {/* TAB 8: PCR PRIMER DESIGNER */}
          {activeTab === "primers" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">Thermodynamic PCR Primer Designer</h1>
                  <p className="text-xs text-slate-400">Nearest-neighbor Tm screening, GC clamp validation, and ranked amplicon pairs.</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs text-slate-300">
                    Target Tm: <b className="text-cyan-300">{targetTm}°C</b>
                    <input type="range" min={52} max={68} value={targetTm} onChange={(e) => setTargetTm(Number(e.target.value))} className="ml-2 w-24 accent-cyan-400 align-middle" />
                  </label>
                  <button onClick={runPrimers} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold">
                    <Play className="w-3.5 h-3.5" /> Design Primers
                  </button>
                </div>
              </div>
              <textarea rows={4} value={primerDna} onChange={(e) => setPrimerDna(e.target.value)} className="w-full rounded-xl bg-[#0b1220] border border-slate-800 p-3.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500" />
              {primerResult && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {primerResult.primer_pairs.map((p: any, idx: number) => (
                    <div key={idx} className="rounded-xl bg-[#0b1220] border border-slate-800 p-4 space-y-2 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="font-sans font-bold text-white">Pair #{idx + 1} · {p.amplicon_bp} bp</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">Score {p.quality_score}</span>
                      </div>
                      <div className="p-2 rounded bg-slate-900/80 text-cyan-300">FWD: {p.forward.sequence} (Tm {p.forward.tm_c}°C)</div>
                      <div className="p-2 rounded bg-slate-900/80 text-amber-300">REV: {p.reverse.sequence} (Tm {p.reverse.tm_c}°C)</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 9: 3D PROTEIN STRUCTURE VIEWER */}
          {activeTab === "structure" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-white">Interactive 3D Protein Structure Viewer</h1>
                <p className="text-xs text-slate-400">Real-time WebGL inspection of RCSB PDB crystal structures and AlphaFold DB models.</p>
              </div>
              <Protein3DViewer />
            </div>
          )}
        </main>
      </div>

      {/* Academic Methods & BibTeX Modal */}
      {methodsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#0b1220] p-6 relative space-y-4 shadow-2xl">
            <button onClick={() => setMethodsOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              Reproducible Methods & BibTeX Citation
            </h3>
            {methodsData && (
              <>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                  {methodsData.methods_paragraph}
                </div>
                <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-200 overflow-x-auto">
                  {methodsData.bibtex}
                </pre>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${methodsData.methods_paragraph}\n\n${methodsData.bibtex}`);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied to Clipboard!" : "Copy Methods + BibTeX"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
