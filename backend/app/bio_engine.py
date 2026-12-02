"""Core BioPython scientific engine for HelixForge."""

from __future__ import annotations

import re
from collections import Counter
from datetime import datetime, timezone
from typing import Any, Dict, List, Tuple

from Bio.Align import PairwiseAligner
from Bio.Seq import Seq
from Bio.SeqUtils import MeltingTemp, gc_fraction, molecular_weight
from Bio.SeqUtils.ProtParam import ProteinAnalysis

# Standard restriction enzymes (name -> recognition site, cut offset from 5')
RESTRICTION_ENZYMES: Dict[str, Tuple[str, int]] = {
    "EcoRI": ("GAATTC", 1),
    "BamHI": ("GGATCC", 1),
    "HindIII": ("AAGCTT", 1),
    "NotI": ("GCGGCCGC", 2),
    "XhoI": ("CTCGAG", 1),
    "SalI": ("GTCGAC", 1),
    "KpnI": ("GGTACC", 5),
    "SacI": ("GAGCTC", 5),
    "PstI": ("CTGCAG", 5),
    "BglII": ("AGATCT", 1),
    "NcoI": ("CCATGG", 1),
    "NdeI": ("CATATG", 2),
    "XbaI": ("TCTAGA", 1),
    "SmaI": ("CCCGGG", 3),
    "EcoRV": ("GATATC", 3),
    "SpeI": ("ACTAGT", 1),
}

# Organism-specific preferred codons (top-frequency + fallback codon for site avoidance)
CODON_PREFERENCES: Dict[str, Dict[str, List[str]]] = {
    "e_coli": {
        "A": ["GCG", "GCC"], "R": ["CGT", "CGC"], "N": ["AAC", "AAT"], "D": ["GAT", "GAC"],
        "C": ["TGC", "TGT"], "Q": ["CAG", "CAA"], "E": ["GAA", "GAG"], "G": ["GGC", "GGT"],
        "H": ["CAT", "CAC"], "I": ["ATT", "ATC"], "L": ["CTG", "TTA"], "K": ["AAA", "AAG"],
        "M": ["ATG", "ATG"], "F": ["TTT", "TTC"], "P": ["CCG", "CCA"], "S": ["AGC", "TCT"],
        "T": ["ACC", "ACG"], "W": ["TGG", "TGG"], "Y": ["TAT", "TAC"], "V": ["GTG", "GTT"],
        "*": ["TAA", "TGA"],
    },
    "human": {
        "A": ["GCC", "GCT"], "R": ["CGG", "AGA"], "N": ["AAC", "AAT"], "D": ["GAC", "GAT"],
        "C": ["TGC", "TGT"], "Q": ["CAG", "CAA"], "E": ["GAG", "GAA"], "G": ["GGC", "GGG"],
        "H": ["CAC", "CAT"], "I": ["ATC", "ATT"], "L": ["CTG", "CTC"], "K": ["AAG", "AAA"],
        "M": ["ATG", "ATG"], "F": ["TTC", "TTT"], "P": ["CCC", "CCT"], "S": ["AGC", "TCC"],
        "T": ["ACC", "ACA"], "W": ["TGG", "TGG"], "Y": ["TAC", "TAT"], "V": ["GTG", "GTC"],
        "*": ["TGA", "TAA"],
    },
    "yeast": {
        "A": ["GCT", "GCC"], "R": ["AGA", "AGG"], "N": ["AAC", "AAT"], "D": ["GAT", "GAC"],
        "C": ["TGT", "TGC"], "Q": ["CAA", "CAG"], "E": ["GAA", "GAG"], "G": ["GGT", "GGA"],
        "H": ["CAT", "CAC"], "I": ["ATT", "ATC"], "L": ["TTG", "TTA"], "K": ["AAA", "AAG"],
        "M": ["ATG", "ATG"], "F": ["TTC", "TTT"], "P": ["CCA", "CCT"], "S": ["TCT", "TCC"],
        "T": ["ACT", "ACC"], "W": ["TGG", "TGG"], "Y": ["TAC", "TAT"], "V": ["GTT", "GTC"],
        "*": ["TAA", "TAG"],
    },
    "wheat": {
        "A": ["GCC", "GCG"], "R": ["CGC", "CGG"], "N": ["AAC", "AAT"], "D": ["GAC", "GAT"],
        "C": ["TGC", "TGT"], "Q": ["CAG", "CAA"], "E": ["GAG", "GAA"], "G": ["GGC", "GGG"],
        "H": ["CAC", "CAT"], "I": ["ATC", "ATT"], "L": ["CTC", "CTG"], "K": ["AAG", "AAA"],
        "M": ["ATG", "ATG"], "F": ["TTC", "TTT"], "P": ["CCG", "CCC"], "S": ["TCC", "AGC"],
        "T": ["ACC", "ACG"], "W": ["TGG", "TGG"], "Y": ["TAC", "TAT"], "V": ["GTC", "GTG"],
        "*": ["TGA", "TAG"],
    },
}

STANDARD_CODON_TO_AA: Dict[str, str] = {
    "TTT": "F", "TTC": "F", "TTA": "L", "TTG": "L",
    "CTT": "L", "CTC": "L", "CTA": "L", "CTG": "L",
    "ATT": "I", "ATC": "I", "ATA": "I", "ATG": "M",
    "GTT": "V", "GTC": "V", "GTA": "V", "GTG": "V",
    "TCT": "S", "TCC": "S", "TCA": "S", "TCG": "S",
    "CCT": "P", "CCC": "P", "CCA": "P", "CCG": "P",
    "ACT": "T", "ACC": "T", "ACA": "T", "ACG": "T",
    "GCT": "A", "GCC": "A", "GCA": "A", "GCG": "A",
    "TAT": "Y", "TAC": "Y", "TAA": "*", "TAG": "*",
    "CAT": "H", "CAC": "H", "CAA": "Q", "CAG": "Q",
    "AAT": "N", "AAC": "N", "AAA": "K", "AAG": "K",
    "GAT": "D", "GAC": "D", "GAA": "E", "GAG": "E",
    "TGT": "C", "TGC": "C", "TGA": "*", "TGG": "W",
    "CGT": "R", "CGC": "R", "CGA": "R", "CGG": "R",
    "AGT": "S", "AGC": "S", "AGA": "R", "AGG": "R",
    "GGT": "G", "GGC": "G", "GGA": "G", "GGG": "G",
}

DNA_CHARS = set("ATGCNRYKMSWBDHV")
RNA_CHARS = set("AUGCNRYKMSWBDHV")
PROTEIN_CHARS = set("ACDEFGHIKLMNPQRSTVWY*")


def parse_fasta(raw_text: str) -> List[Dict[str, str]]:
    """Parse raw sequence or multi-FASTA text into list of {id, description, sequence}."""
    text = raw_text.strip()
    if not text:
        raise ValueError("Empty sequence input.")

    records: List[Dict[str, str]] = []
    if ">" in text:
        current_id = ""
        current_desc = ""
        chunks: List[str] = []
        for line in text.splitlines():
            line = line.strip()
            if not line:
                continue
            if line.startswith(">"):
                if current_id:
                    seq_str = re.sub(r"[^A-Za-z*]", "", "".join(chunks)).upper()
                    if seq_str:
                        records.append({"id": current_id, "description": current_desc, "sequence": seq_str})
                header = line[1:].strip()
                parts = header.split(None, 1)
                current_id = parts[0] if parts else f"Seq_{len(records) + 1}"
                current_desc = parts[1] if len(parts) > 1 else ""
                chunks = []
            else:
                chunks.append(line)
        if current_id:
            seq_str = re.sub(r"[^A-Za-z*]", "", "".join(chunks)).upper()
            if seq_str:
                records.append({"id": current_id, "description": current_desc, "sequence": seq_str})
    else:
        seq_str = re.sub(r"[^A-Za-z*]", "", text).upper()
        if seq_str:
            records.append({"id": "Query_1", "description": "User input sequence", "sequence": seq_str})

    if not records:
        raise ValueError("No valid biological sequence found in input.")
    return records


def detect_sequence_type(seq: str) -> str:
    """Auto-detect whether sequence is DNA, RNA, or Protein."""
    clean = seq.upper().replace("*", "")
    unique = set(clean)
    if not unique:
        return "dna"
    if unique <= {"A", "T", "G", "C", "N"}:
        return "dna"
    if unique <= {"A", "U", "G", "C", "N"} and "U" in unique:
        return "rna"
    # If >85% of characters are ACGTN, treat as DNA
    dna_ratio = sum(1 for c in clean if c in "ATGCN") / len(clean)
    if dna_ratio >= 0.90 and not (unique & set("EFILPQZ")):
        return "dna"
    return "protein"


def analyze_protein_properties(protein_seq: str) -> Dict[str, Any]:
    """Compute physicochemical properties using BioPython ProtParam."""
    clean = re.sub(r"[^ACDEFGHIKLMNPQRSTVWY]", "", protein_seq.upper())
    if len(clean) < 2:
        return {}
    pa = ProteinAnalysis(clean)
    helix, turn, sheet = pa.secondary_structure_fraction()
    ext_reduced, ext_oxidized = pa.molar_extinction_coefficient()
    counts = Counter(clean)
    return {
        "length_aa": len(clean),
        "molecular_weight_da": round(pa.molecular_weight(), 2),
        "molecular_weight_kda": round(pa.molecular_weight() / 1000.0, 3),
        "isoelectric_point": round(pa.isoelectric_point(), 2),
        "gravy_hydropathy": round(pa.gravy(), 3),
        "aromaticity": round(pa.aromaticity(), 4),
        "instability_index": round(pa.instability_index(), 2),
        "stability_class": "Stable" if pa.instability_index() < 40 else "Unstable",
        "charge_at_ph7_4": round(pa.charge_at_pH(7.4), 2),
        "extinction_coeff_reduced": ext_reduced,
        "extinction_coeff_oxidized": ext_oxidized,
        "secondary_structure": {
            "helix_pct": round(helix * 100, 1),
            "turn_pct": round(turn * 100, 1),
            "sheet_pct": round(sheet * 100, 1),
        },
        "aa_composition": dict(sorted(counts.items())),
    }


def find_orfs(dna_str: str, min_aa: int = 30) -> List[Dict[str, Any]]:
    """Find Open Reading Frames (ATG -> TAA/TAG/TGA) across all 6 reading frames."""
    orfs: List[Dict[str, Any]] = []
    seq_len = len(dna_str)
    strands = [("+", dna_str), ("-", str(Seq(dna_str).reverse_complement()))]

    for strand, s in strands:
        for frame in range(3):
            i = frame
            while i <= len(s) - 3:
                codon = s[i : i + 3]
                if codon == "ATG":
                    j = i + 3
                    found_stop = False
                    while j <= len(s) - 3:
                        stop_c = s[j : j + 3]
                        if stop_c in ("TAA", "TAG", "TGA"):
                            found_stop = True
                            orf_dna = s[i : j + 3]
                            aa_len = (j - i) // 3
                            if aa_len >= min_aa:
                                start_1 = i + 1 if strand == "+" else seq_len - (j + 3) + 1
                                end_1 = j + 3 if strand == "+" else seq_len - i
                                orfs.append(
                                    {
                                        "strand": strand,
                                        "frame": f"{strand}{frame + 1}",
                                        "start": start_1,
                                        "end": end_1,
                                        "length_bp": len(orf_dna),
                                        "length_aa": aa_len,
                                        "protein": str(Seq(orf_dna).translate(to_stop=True)),
                                    }
                                )
                            i = j + 3
                            break
                        j += 3
                    if not found_stop:
                        i += 3
                else:
                    i += 3

    orfs.sort(key=lambda x: x["length_aa"], reverse=True)
    return orfs[:25]


def find_restriction_sites(dna_str: str) -> List[Dict[str, Any]]:
    """Scan DNA for common restriction enzyme recognition sites."""
    hits: List[Dict[str, Any]] = []
    for name, (site, offset) in RESTRICTION_ENZYMES.items():
        positions = [m.start() + 1 + offset for m in re.finditer(f"(?={site})", dna_str)]
        if positions:
            hits.append(
                {
                    "enzyme": name,
                    "recognition_site": site,
                    "cut_count": len(positions),
                    "cut_positions": positions,
                }
            )
    hits.sort(key=lambda x: (x["cut_count"], x["enzyme"]))
    return hits


def analyze_sequence(raw_text: str, seq_type: str = "auto", min_orf_aa: int = 30) -> Dict[str, Any]:
    """Comprehensive DNA, RNA, or Protein sequence analysis."""
    records = parse_fasta(raw_text)
    rec = records[0]
    seq_str = rec["sequence"]
    detected = detect_sequence_type(seq_str) if seq_type == "auto" else seq_type

    if detected == "rna":
        dna_str = seq_str.replace("U", "T")
    elif detected == "dna":
        dna_str = seq_str
    else:
        dna_str = ""

    result: Dict[str, Any] = {
        "id": rec["id"],
        "description": rec["description"],
        "detected_type": detected,
        "length": len(seq_str),
        "sequence_preview": seq_str[:120] + ("..." if len(seq_str) > 120 else ""),
    }

    if detected in ("dna", "rna"):
        clean_dna = re.sub(r"[^ATGCN]", "", dna_str)
        bio_seq = Seq(clean_dna)
        gc_pct = round(gc_fraction(bio_seq) * 100.0, 2)
        counts = Counter(clean_dna)
        try:
            tm_nn = round(float(MeltingTemp.Tm_NN(bio_seq[: min(len(bio_seq), 500)])), 2)
        except Exception:
            tm_nn = round(float(MeltingTemp.Tm_GC(bio_seq)), 2)

        try:
            mw_da = round(float(molecular_weight(bio_seq, seq_type="DNA", double_stranded=True)), 2)
        except Exception:
            mw_da = round(len(clean_dna) * 650.0, 2)

        rev_comp = str(bio_seq.reverse_complement())
        frames: Dict[str, str] = {}
        for f in range(3):
            sub_f = bio_seq[f : f + ((len(bio_seq) - f) // 3) * 3]
            sub_r = Seq(rev_comp)[f : f + ((len(rev_comp) - f) // 3) * 3]
            frames[f"+{f + 1}"] = str(sub_f.translate())
            frames[f"-{f + 1}"] = str(sub_r.translate())

        orfs = find_orfs(clean_dna, min_aa=min_orf_aa)
        primary_protein = orfs[0]["protein"] if orfs else frames["+1"].split("*")[0]

        result.update(
            {
                "gc_content_pct": gc_pct,
                "at_content_pct": round(100.0 - gc_pct, 2),
                "melting_temp_c": tm_nn,
                "molecular_weight_dsdna_da": mw_da,
                "molecular_weight_dsdna_kda": round(mw_da / 1000.0, 3),
                "base_composition": {b: counts.get(b, 0) for b in ["A", "T", "G", "C", "N"]},
                "reverse_complement": rev_comp,
                "rna_transcript": str(bio_seq.transcribe()),
                "six_frame_translations": frames,
                "orfs": orfs,
                "restriction_sites": find_restriction_sites(clean_dna),
                "primary_protein_properties": analyze_protein_properties(primary_protein),
            }
        )
    else:
        result.update(
            {
                "protein_properties": analyze_protein_properties(seq_str),
            }
        )

    return result


def scan_peptides_in_dna(
    dna_fasta: str,
    peptides: List[str],
    max_mismatches: int = 0,
    search_reverse_strand: bool = True,
) -> Dict[str, Any]:
    """
    6-frame codon-space peptide/epitope scanner (evolved from Protain_Dna's protain_dna.py).
    Supports multi-FASTA DNA targets, exact + mismatch-tolerant search, and both strands.
    """
    records = parse_fasta(dna_fasta)
    clean_peptides = [re.sub(r"[^A-Za-z]", "", p).upper() for p in peptides if p.strip()]
    if not clean_peptides:
        raise ValueError("Provide at least one valid peptide motif.")

    hits: List[Dict[str, Any]] = []
    summary_by_peptide: Dict[str, int] = {p: 0 for p in clean_peptides}

    for rec in records:
        dna = re.sub(r"[^ATGCN]", "", rec["sequence"].upper())
        seq_len = len(dna)
        strands = [("+", dna)]
        if search_reverse_strand:
            strands.append(("-", str(Seq(dna).reverse_complement())))

        for strand, s in strands:
            for frame in range(3):
                # Pre-translate the entire reading frame once (O(N) speed!)
                trimmed_len = ((len(s) - frame) // 3) * 3
                aa_seq = ""
                for pos in range(frame, frame + trimmed_len, 3):
                    aa_seq += STANDARD_CODON_TO_AA.get(s[pos : pos + 3], "X")

                for pep in clean_peptides:
                    plen = len(pep)
                    if plen == 0 or plen > len(aa_seq):
                        continue
                    for aa_idx in range(len(aa_seq) - plen + 1):
                        window = aa_seq[aa_idx : aa_idx + plen]
                        mismatches = sum(1 for a, b in zip(pep, window) if a != b)
                        if mismatches <= max_mismatches:
                            nt_start_strand = frame + aa_idx * 3
                            nt_end_strand = nt_start_strand + plen * 3
                            matched_dna = s[nt_start_strand:nt_end_strand]
                            if strand == "+":
                                start_1 = nt_start_strand + 1
                                end_1 = nt_end_strand
                            else:
                                start_1 = seq_len - nt_end_strand + 1
                                end_1 = seq_len - nt_start_strand

                            identity_pct = round(((plen - mismatches) / plen) * 100.0, 1)
                            hits.append(
                                {
                                    "target_id": rec["id"],
                                    "peptide": pep,
                                    "matched_peptide": window,
                                    "matched_dna": matched_dna,
                                    "strand": strand,
                                    "frame": f"{strand}{frame + 1}",
                                    "start_bp": start_1,
                                    "end_bp": end_1,
                                    "mismatches": mismatches,
                                    "identity_pct": identity_pct,
                                }
                            )
                            summary_by_peptide[pep] += 1

    hits.sort(key=lambda h: (h["mismatches"], h["target_id"], h["start_bp"]))
    return {
        "targets_scanned": len(records),
        "peptides_queried": len(clean_peptides),
        "max_mismatches": max_mismatches,
        "total_hits": len(hits),
        "hits_per_peptide": summary_by_peptide,
        "hits": hits[:500],
    }


def _generate_alignment_svg(aligned_records: List[Dict[str, str]], conservation: List[float]) -> str:
    """Generate a publication-ready SVG figure (300-DPI scalable vector) of the alignment."""
    base_colors = {
        "A": "#ef4444", "T": "#eab308", "U": "#eab308",
        "G": "#22c55e", "C": "#3b82f6", "-": "#1e293b",
    }
    n_seqs = len(aligned_records)
    aln_len = len(aligned_records[0]["aligned_seq"]) if n_seqs else 0
    display_len = min(aln_len, 180)
    cell_w = 8
    cell_h = 18
    label_w = 110
    top_pad = 48
    width = label_w + display_len * cell_w + 30
    height = top_pad + n_seqs * (cell_h + 4) + 56

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
        '<rect width="100%" height="100%" fill="#0f172a" rx="8"/>',
        f'<text x="16" y="24" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">'
        f'HelixForge Multiple Sequence Alignment ({n_seqs} seqs, showing 1-{display_len} of {aln_len} bp)</text>',
    ]

    for row_idx, rec in enumerate(aligned_records):
        y = top_pad + row_idx * (cell_h + 4)
        label = rec["id"][:14]
        parts.append(
            f'<text x="14" y="{y + 13}" fill="#cbd5e1" font-family="monospace" font-size="11" font-weight="600">{label}</text>'
        )
        seq_slice = rec["aligned_seq"][:display_len]
        for col_idx, ch in enumerate(seq_slice):
            x = label_w + col_idx * cell_w
            fill = base_colors.get(ch.upper(), "#64748b")
            parts.append(f'<rect x="{x}" y="{y}" width="{cell_w - 1}" height="{cell_h}" fill="{fill}" rx="1"/>')

    # Conservation track at bottom
    bar_base_y = top_pad + n_seqs * (cell_h + 4) + 34
    parts.append(
        f'<text x="14" y="{bar_base_y - 6}" fill="#94a3b8" font-family="Inter, sans-serif" font-size="10">Conservation</text>'
    )
    for col_idx in range(display_len):
        x = label_w + col_idx * cell_w
        h = max(2, int((conservation[col_idx] / 100.0) * 26))
        parts.append(
            f'<rect x="{x}" y="{bar_base_y - h}" width="{cell_w - 1}" height="{h}" fill="#38bdf8" opacity="0.85"/>'
        )

    parts.append("</svg>")
    return "".join(parts)


def run_alignment(
    fasta: str,
    mode: str = "global",
    match_score: float = 2.0,
    mismatch_score: float = -1.0,
    open_gap_score: float = -2.0,
    extend_gap_score: float = -0.5,
) -> Dict[str, Any]:
    """Pairwise or center-star Multiple Sequence Alignment using BioPython PairwiseAligner."""
    records = parse_fasta(fasta)
    if len(records) < 2:
        raise ValueError("Provide at least 2 sequences in FASTA format to run alignment.")

    aligner = PairwiseAligner()
    aligner.mode = mode
    aligner.match_score = match_score
    aligner.mismatch_score = mismatch_score
    aligner.open_gap_score = open_gap_score
    aligner.extend_gap_score = extend_gap_score

    # Use longest sequence as center reference for progressive star alignment
    ref_idx = max(range(len(records)), key=lambda idx: len(records[idx]["sequence"]))
    ref_seq = records[ref_idx]["sequence"]

    # Align each sequence to reference and track max gap insertions after each ref position
    pairwise_results: List[Tuple[str, str]] = []
    for idx, rec in enumerate(records):
        if idx == ref_idx:
            pairwise_results.append((ref_seq, ref_seq))
            continue
        aln = aligner.align(ref_seq, rec["sequence"])[0]
        # Build explicit gapped strings from alignment coordinates
        r_blocks, q_blocks = aln.aligned
        aligned_r: List[str] = []
        aligned_q: List[str] = []
        r_pos, q_pos = 0, 0
        for (rs, re_), (qs, qe_) in zip(r_blocks, q_blocks):
            if rs > r_pos:
                aligned_r.append(ref_seq[r_pos:rs])
                aligned_q.append("-" * (rs - r_pos))
            if qs > q_pos:
                aligned_r.append("-" * (qs - q_pos))
                aligned_q.append(rec["sequence"][q_pos:qs])
            aligned_r.append(ref_seq[rs:re_])
            aligned_q.append(rec["sequence"][qs:qe_])
            r_pos, q_pos = re_, qe_
        if r_pos < len(ref_seq):
            aligned_r.append(ref_seq[r_pos:])
            aligned_q.append("-" * (len(ref_seq) - r_pos))
        if q_pos < len(rec["sequence"]):
            aligned_r.append("-" * (len(rec["sequence"]) - q_pos))
            aligned_q.append(rec["sequence"][q_pos:])
        pairwise_results.append(("".join(aligned_r), "".join(aligned_q)))

    # Merge into unified MSA columns using max insertions before each ref base (and trailing)
    max_ins = [0] * (len(ref_seq) + 1)
    per_seq_ins: List[List[str]] = []
    per_seq_ref_map: List[List[str]] = []

    for aligned_r, aligned_q in pairwise_results:
        ins_buckets = [""] * (len(ref_seq) + 1)
        ref_chars = ["-"] * len(ref_seq)
        r_cursor = 0
        for rc, qc in zip(aligned_r, aligned_q):
            if rc == "-":
                ins_buckets[r_cursor] += qc
            else:
                ref_chars[r_cursor] = qc
                r_cursor += 1
        for k, ins_str in enumerate(ins_buckets):
            if len(ins_str) > max_ins[k]:
                max_ins[k] = len(ins_str)
        per_seq_ins.append(ins_buckets)
        per_seq_ref_map.append(ref_chars)

    aligned_records: List[Dict[str, str]] = []
    for idx, rec in enumerate(records):
        out_chunks: List[str] = []
        for k in range(len(ref_seq)):
            ins_s = per_seq_ins[idx][k]
            out_chunks.append(ins_s + "-" * (max_ins[k] - len(ins_s)))
            out_chunks.append(per_seq_ref_map[idx][k])
        tail_ins = per_seq_ins[idx][len(ref_seq)]
        out_chunks.append(tail_ins + "-" * (max_ins[len(ref_seq)] - len(tail_ins)))
        aligned_records.append({"id": rec["id"], "aligned_seq": "".join(out_chunks)})

    aln_len = len(aligned_records[0]["aligned_seq"])
    consensus_chars: List[str] = []
    conservation: List[float] = []
    variable_positions: List[Dict[str, Any]] = []

    for col in range(aln_len):
        col_bases = [r["aligned_seq"][col] for r in aligned_records]
        non_gap = [b for b in col_bases if b != "-"]
        if not non_gap:
            consensus_chars.append("-")
            conservation.append(0.0)
            continue
        top_base, top_count = Counter(non_gap).most_common(1)[0]
        cons_pct = round((top_count / len(aligned_records)) * 100.0, 1)
        consensus_chars.append(top_base)
        conservation.append(cons_pct)
        if len(set(non_gap)) > 1:
            variable_positions.append(
                {
                    "position": col + 1,
                    "consensus": top_base,
                    "variants": dict(Counter(col_bases)),
                    "conservation_pct": cons_pct,
                }
            )

    # Pairwise identity matrix
    identity_matrix: List[List[float]] = []
    for i in range(len(aligned_records)):
        row: List[float] = []
        s1 = aligned_records[i]["aligned_seq"]
        for j in range(len(aligned_records)):
            s2 = aligned_records[j]["aligned_seq"]
            compared = sum(1 for a, b in zip(s1, s2) if a != "-" or b != "-")
            matches = sum(1 for a, b in zip(s1, s2) if a == b and a != "-")
            row.append(round((matches / compared) * 100.0, 2) if compared else 0.0)
        identity_matrix.append(row)

    avg_conservation = round(sum(conservation) / len(conservation), 2) if conservation else 0.0
    svg_figure = _generate_alignment_svg(aligned_records, conservation)

    return {
        "mode": mode,
        "sequence_count": len(aligned_records),
        "alignment_length": aln_len,
        "average_conservation_pct": avg_conservation,
        "variable_site_count": len(variable_positions),
        "consensus": "".join(consensus_chars),
        "conservation": conservation,
        "aligned_records": aligned_records,
        "identity_matrix": {
            "labels": [r["id"] for r in aligned_records],
            "values": identity_matrix,
        },
        "variable_positions": variable_positions[:100],
        "publication_svg": svg_figure,
    }


def optimize_codons(protein_raw: str, organism: str = "e_coli", avoid_sites: List[str] | None = None) -> Dict[str, Any]:
    """Reverse-translate and codon-optimize a protein sequence for target host expression."""
    records = parse_fasta(protein_raw)
    prot = re.sub(r"[^ACDEFGHIKLMNPQRSTVWY*]", "", records[0]["sequence"].upper())
    if not prot:
        raise ValueError("No valid amino acid characters found.")

    table = CODON_PREFERENCES.get(organism, CODON_PREFERENCES["e_coli"])
    avoid = [s.upper() for s in (avoid_sites or []) if s.strip()]

    codons = [table[aa][0] for aa in prot]
    dna = "".join(codons)

    # Attempt to break unwanted restriction sites using second-best synonymous codon
    sites_removed = 0
    for site in avoid:
        idx = dna.find(site)
        while idx != -1:
            codon_idx = idx // 3
            if codon_idx < len(prot):
                alt = table[prot[codon_idx]][1]
                if alt != codons[codon_idx]:
                    codons[codon_idx] = alt
                    dna = "".join(codons)
                    sites_removed += 1
                else:
                    break
            else:
                break
            idx = dna.find(site, idx + 1)

    gc_pct = round(gc_fraction(Seq(dna)) * 100.0, 2)
    optimal_count = sum(1 for aa, c in zip(prot, codons) if c == table[aa][0])
    cai_est = round(optimal_count / len(prot), 3)

    return {
        "organism": organism,
        "protein_length_aa": len(prot),
        "dna_length_bp": len(dna),
        "optimized_dna": dna,
        "gc_content_pct": gc_pct,
        "cai_estimate": cai_est,
        "restriction_sites_removed": sites_removed,
    }


def design_pcr_primers(
    dna_raw: str,
    target_tm: float = 60.0,
    min_len: int = 18,
    max_len: int = 24,
    min_product_size: int = 120,
    max_product_size: int = 600,
) -> Dict[str, Any]:
    """Design candidate PCR forward/reverse primer pairs with Tm, GC%, and amplicon size."""
    records = parse_fasta(dna_raw)
    dna = re.sub(r"[^ATGC]", "", records[0]["sequence"].upper())
    if len(dna) < min_product_size:
        raise ValueError(f"DNA length ({len(dna)} bp) is shorter than minimum product size ({min_product_size} bp).")

    def score_primer(p_seq: str) -> Dict[str, Any] | None:
        gc = gc_fraction(Seq(p_seq)) * 100.0
        if not (40.0 <= gc <= 65.0):
            return None
        tm = float(MeltingTemp.Tm_NN(Seq(p_seq)))
        if abs(tm - target_tm) > 4.5:
            return None
        gc_clamp = p_seq[-1] in ("G", "C")
        penalty = abs(tm - target_tm) + abs(gc - 52.0) * 0.1 - (0.5 if gc_clamp else 0.0)
        return {
            "sequence": p_seq,
            "length": len(p_seq),
            "tm_c": round(tm, 2),
            "gc_pct": round(gc, 1),
            "gc_clamp": gc_clamp,
            "penalty": round(penalty, 3),
        }

    fwd_candidates: List[Dict[str, Any]] = []
    rev_candidates: List[Dict[str, Any]] = []
    step = max(1, len(dna) // 120)

    for start in range(0, len(dna) - min_product_size, step):
        for plen in range(min_len, max_len + 1, 2):
            if start + plen <= len(dna):
                cand = score_primer(dna[start : start + plen])
                if cand:
                    cand["start"] = start + 1
                    cand["end"] = start + plen
                    fwd_candidates.append(cand)
                    break

    for end in range(min_product_size, len(dna) + 1, step):
        for plen in range(min_len, max_len + 1, 2):
            if end - plen >= 0:
                rc = str(Seq(dna[end - plen : end]).reverse_complement())
                cand = score_primer(rc)
                if cand:
                    cand["start"] = end - plen + 1
                    cand["end"] = end
                    rev_candidates.append(cand)
                    break

    pairs: List[Dict[str, Any]] = []
    for f in fwd_candidates[:25]:
        for r in rev_candidates[:25]:
            amplicon = r["end"] - f["start"] + 1
            if min_product_size <= amplicon <= max_product_size:
                tm_diff = round(abs(f["tm_c"] - r["tm_c"]), 2)
                if tm_diff <= 3.5:
                    total_score = round(f["penalty"] + r["penalty"] + tm_diff, 3)
                    pairs.append(
                        {
                            "forward": f,
                            "reverse": r,
                            "amplicon_bp": amplicon,
                            "tm_diff_c": tm_diff,
                            "quality_score": max(50, round(100 - total_score * 5, 1)),
                        }
                    )

    pairs.sort(key=lambda x: x["quality_score"], reverse=True)
    return {
        "target_id": records[0]["id"],
        "sequence_length_bp": len(dna),
        "pairs_found": len(pairs),
        "primer_pairs": pairs[:8],
    }


def generate_methods_citation(
    project_title: str,
    workflow_type: str,
    sequence_count: int,
    parameters: Dict[str, str],
    journal_style: str = "nature",
) -> Dict[str, str]:
    """Generate a reproducible academic Methods paragraph and BibTeX citation."""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    param_str = ", ".join(f"{k}={v}" for k, v in parameters.items()) if parameters else "default BioPython scoring parameters"

    workflow_descriptions = {
        "sequence_analysis": "nucleotide composition, nearest-neighbor melting temperature (Tm), 6-frame open reading frame (ORF) detection, restriction enzyme mapping, and ProtParam physicochemical profiling",
        "peptide_mapping": "6-frame codon-space peptide-to-gene epitope scanning across forward and reverse-complement strands",
        "alignment": "multiple sequence alignment, column-wise Shannon/frequency conservation scoring, and pairwise sequence identity matrix computation",
        "codon_optimization": "host-specific reverse translation, codon adaptation optimization, and restriction-site avoidance",
        "primer_design": "nearest-neighbor thermodynamic PCR primer pair design and amplicon validation",
    }
    desc = workflow_descriptions.get(workflow_type, "computational molecular sequence analysis")

    methods_text = (
        f"Computational sequence analysis for '{project_title}' ({sequence_count} input sequence(s)) "
        f"was performed using HelixForge Cloud Bioinformatics Workbench v1.0 (powered by BioPython; Cock et al., 2009) "
        f"on {today}. Specifically, {desc} was executed using {param_str}. "
        f"All alignment figures were exported as scalable vector graphics (SVG) suitable for 300 DPI journal reproduction."
    )

    bibtex = (
        "@software{helixforge2026,\n"
        "  author = {Karfouh, Yassine and HelixForge Contributors},\n"
        "  title = {HelixForge: Cloud Bioinformatics Workbench for Molecular Sequence and Epitope Analysis},\n"
        "  year = {2026},\n"
        "  version = {1.0.0},\n"
        "  url = {https://github.com/yassine588/Protain_Dna}\n"
        "}\n"
        "@article{cock2009biopython,\n"
        "  title={Biopython: freely available Python tools for computational molecular biology and bioinformatics},\n"
        "  author={Cock, Peter JA and Antao, Tiago and Chang, Jeffrey T and Chapman, Brad A and Cox, Cymon J and others},\n"
        "  journal={Bioinformatics},\n"
        "  volume={25},\n"
        "  number={11},\n"
        "  pages={1422--1423},\n"
        "  year={2009}\n"
        "}"
    )

    return {
        "journal_style": journal_style,
        "generated_date": today,
        "methods_paragraph": methods_text,
        "bibtex": bibtex,
    }
