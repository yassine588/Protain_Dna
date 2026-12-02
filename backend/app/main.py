"""HelixForge FastAPI Application."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.bio_engine import (
    analyze_sequence,
    design_pcr_primers,
    generate_methods_citation,
    optimize_codons,
    run_alignment,
    scan_peptides_in_dna,
)
from app.models import (
    AlignmentRequest,
    CodonOptimizeRequest,
    CrisprDesignRequest,
    ExternalFetchRequest,
    MethodsExportRequest,
    MutationSimulateRequest,
    PeptideScanRequest,
    PhyloTreeRequest,
    PrimerDesignRequest,
    ProteinProfileRequest,
    SequenceAnalyzeRequest,
)
from app.presets import BENCHMARK_PRESETS, STRUCTURES_PRESETS
from app.v2_engine import (
    build_phylogenetic_tree,
    compute_protein_profiles,
    design_crispr_guides,
    fetch_external_sequence,
    simulate_mutation,
)

app = FastAPI(
    title="HelixForge Cloud Bioinformatics API",
    description="Commercial-grade molecular biology, peptide-to-gene epitope scanning, MSA, primer design & 3D structure API.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def health() -> dict:
    return {"status": "ok", "service": "HelixForge Scientific Engine", "version": "1.0.0"}


@app.get("/api/v1/presets")
def get_presets() -> dict:
    return {"benchmarks": BENCHMARK_PRESETS, "structures": STRUCTURES_PRESETS}


@app.post("/api/v1/sequence/analyze")
def api_analyze_sequence(req: SequenceAnalyzeRequest) -> dict:
    try:
        return analyze_sequence(req.sequence, seq_type=req.seq_type, min_orf_aa=req.min_orf_aa)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/peptide/scan")
def api_peptide_scan(req: PeptideScanRequest) -> dict:
    try:
        return scan_peptides_in_dna(
            dna_fasta=req.dna_fasta,
            peptides=req.peptides,
            max_mismatches=req.max_mismatches,
            search_reverse_strand=req.search_reverse_strand,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/align")
def api_align(req: AlignmentRequest) -> dict:
    try:
        return run_alignment(
            fasta=req.fasta,
            mode=req.mode,
            match_score=req.match_score,
            mismatch_score=req.mismatch_score,
            open_gap_score=req.open_gap_score,
            extend_gap_score=req.extend_gap_score,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/codon/optimize")
def api_codon_optimize(req: CodonOptimizeRequest) -> dict:
    try:
        return optimize_codons(
            protein_raw=req.protein,
            organism=req.organism,
            avoid_sites=req.avoid_sites,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/primers/design")
def api_primer_design(req: PrimerDesignRequest) -> dict:
    try:
        return design_pcr_primers(
            dna_raw=req.dna,
            target_tm=req.target_tm,
            min_len=req.min_len,
            max_len=req.max_len,
            min_product_size=req.min_product_size,
            max_product_size=req.max_product_size,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/export/methods")
def api_export_methods(req: MethodsExportRequest) -> dict:
    return generate_methods_citation(
        project_title=req.project_title,
        workflow_type=req.workflow_type,
        sequence_count=req.sequence_count,
        parameters=req.parameters,
        journal_style=req.journal_style,
    )


@app.post("/api/v1/fetch/external")
def api_fetch_external(req: ExternalFetchRequest) -> dict:
    try:
        return fetch_external_sequence(accession=req.accession, source=req.source)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/phylo/tree")
def api_phylo_tree(req: PhyloTreeRequest) -> dict:
    try:
        return build_phylogenetic_tree(fasta=req.fasta, method=req.method)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/crispr/design")
def api_crispr_design(req: CrisprDesignRequest) -> dict:
    try:
        return design_crispr_guides(dna_raw=req.dna, nuclease=req.nuclease, top_n=req.top_n)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/mutation/simulate")
def api_mutation_simulate(req: MutationSimulateRequest) -> dict:
    try:
        return simulate_mutation(dna_raw=req.dna, position_1based=req.position, new_base=req.new_base)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/v1/protein/profile")
def api_protein_profile(req: ProteinProfileRequest) -> dict:
    try:
        return compute_protein_profiles(sequence_raw=req.sequence, window_size=req.window_size)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
