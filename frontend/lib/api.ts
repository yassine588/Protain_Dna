export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `API Error (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchPresets() {
  const res = await fetch(`${API_BASE}/api/v1/presets`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load presets");
  return res.json();
}

export const analyzeSequence = (payload: {
  sequence: string;
  seq_type?: "auto" | "dna" | "rna" | "protein";
  min_orf_aa?: number;
}) => apiPost<any>("/api/v1/sequence/analyze", payload);

export const scanPeptides = (payload: {
  dna_fasta: string;
  peptides: string[];
  max_mismatches: number;
  search_reverse_strand: boolean;
}) => apiPost<any>("/api/v1/peptide/scan", payload);

export const runAlignment = (payload: {
  fasta: string;
  mode: "global" | "local";
}) => apiPost<any>("/api/v1/align", payload);

export const optimizeCodons = (payload: {
  protein: string;
  organism: "e_coli" | "human" | "yeast" | "wheat";
  avoid_sites?: string[];
}) => apiPost<any>("/api/v1/codon/optimize", payload);

export const designPrimers = (payload: {
  dna: string;
  target_tm: number;
  min_product_size?: number;
  max_product_size?: number;
}) => apiPost<any>("/api/v1/primers/design", payload);

export const exportMethods = (payload: {
  project_title: string;
  workflow_type:
    | "sequence_analysis"
    | "peptide_mapping"
    | "alignment"
    | "codon_optimization"
    | "primer_design"
    | "phylogenetics"
    | "crispr_design"
    | "mutation_simulation";
  sequence_count: number;
  parameters: Record<string, string>;
  journal_style: "nature" | "plos" | "ieee";
}) => apiPost<any>("/api/v1/export/methods", payload);

export const fetchExternalSequence = (payload: {
  accession: string;
  source?: "auto" | "ncbi" | "uniprot";
}) => apiPost<any>("/api/v1/fetch/external", payload);

export const buildPhylogeneticTree = (payload: {
  fasta: string;
  method: "nj" | "upgma";
}) => apiPost<any>("/api/v1/phylo/tree", payload);

export const designCrisprGuides = (payload: {
  dna: string;
  nuclease: "spcas9" | "cas12a";
  top_n?: number;
}) => apiPost<any>("/api/v1/crispr/design", payload);

export const simulateMutation = (payload: {
  dna: string;
  position: number;
  new_base: "A" | "T" | "G" | "C";
}) => apiPost<any>("/api/v1/mutation/simulate", payload);

export const computeProteinProfiles = (payload: {
  sequence: string;
  window_size?: number;
}) => apiPost<any>("/api/v1/protein/profile", payload);
