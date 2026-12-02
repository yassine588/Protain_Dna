"""Pydantic v2 request and response models for HelixForge API."""

from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class SequenceAnalyzeRequest(BaseModel):
    sequence: str = Field(..., min_length=3, description="Raw sequence or FASTA text")
    seq_type: Literal["auto", "dna", "rna", "protein"] = "auto"
    min_orf_aa: int = Field(default=30, ge=5, le=1000)


class PeptideScanRequest(BaseModel):
    dna_fasta: str = Field(..., min_length=9, description="Single DNA sequence or multi-FASTA")
    peptides: List[str] = Field(..., min_length=1, description="List of peptide / epitope motifs")
    max_mismatches: int = Field(default=0, ge=0, le=3)
    search_reverse_strand: bool = True


class AlignmentRequest(BaseModel):
    fasta: str = Field(..., min_length=10, description="Multi-FASTA with 2+ sequences")
    mode: Literal["global", "local"] = "global"
    match_score: float = 2.0
    mismatch_score: float = -1.0
    open_gap_score: float = -2.0
    extend_gap_score: float = -0.5


class CodonOptimizeRequest(BaseModel):
    protein: str = Field(..., min_length=2, description="Protein sequence (single-letter AA)")
    organism: Literal["e_coli", "human", "yeast", "wheat"] = "e_coli"
    avoid_sites: List[str] = Field(default_factory=lambda: ["GAATTC", "GGATCC", "AAGCTT"])


class PrimerDesignRequest(BaseModel):
    dna: str = Field(..., min_length=60, description="Target DNA sequence or FASTA")
    target_tm: float = Field(default=60.0, ge=45.0, le=75.0)
    min_len: int = Field(default=18, ge=15, le=30)
    max_len: int = Field(default=24, ge=18, le=35)
    min_product_size: int = Field(default=120, ge=50, le=5000)
    max_product_size: int = Field(default=600, ge=80, le=10000)


class MethodsExportRequest(BaseModel):
    project_title: str = "Bioinformatics Sequence Analysis"
    workflow_type: Literal[
        "sequence_analysis",
        "peptide_mapping",
        "alignment",
        "codon_optimization",
        "primer_design",
        "phylogenetics",
        "crispr_design",
        "mutation_simulation",
    ]
    sequence_count: int = 1
    parameters: Dict[str, str] = Field(default_factory=dict)
    journal_style: Literal["nature", "plos", "ieee"] = "nature"


class ExternalFetchRequest(BaseModel):
    accession: str = Field(..., min_length=3, max_length=30)
    source: Literal["auto", "ncbi", "uniprot"] = "auto"


class PhyloTreeRequest(BaseModel):
    fasta: str = Field(..., min_length=15)
    method: Literal["nj", "upgma"] = "nj"


class CrisprDesignRequest(BaseModel):
    dna: str = Field(..., min_length=30)
    nuclease: Literal["spcas9", "cas12a"] = "spcas9"
    top_n: int = Field(default=15, ge=1, le=50)


class MutationSimulateRequest(BaseModel):
    dna: str = Field(..., min_length=9)
    position: int = Field(..., ge=1)
    new_base: Literal["A", "T", "G", "C", "a", "t", "g", "c"]


class ProteinProfileRequest(BaseModel):
    sequence: str = Field(..., min_length=10)
    window_size: int = Field(default=9, ge=3, le=25)
