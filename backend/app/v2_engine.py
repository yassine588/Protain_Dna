"""HelixForge V2 Scientific Engines: NCBI/UniProt Fetch, Phylogenetics, CRISPR-Cas9, SNP Simulator, Hydropathy/Antigenicity."""

from __future__ import annotations

import io
import re
import urllib.error
import urllib.request
from typing import Any, Dict, List, Tuple

from Bio import Phylo
from Bio.Phylo.TreeConstruction import DistanceMatrix, DistanceTreeConstructor
from Bio.Seq import Seq
from Bio.SeqUtils import gc_fraction

from app.bio_engine import (
    analyze_protein_properties,
    detect_sequence_type,
    find_orfs,
    find_restriction_sites,
    parse_fasta,
    run_alignment,
)

# Kyte-Doolittle hydropathy scale
KYTE_DOOLITTLE: Dict[str, float] = {
    "A": 1.8, "R": -4.5, "N": -3.5, "D": -3.5, "C": 2.5,
    "Q": -3.5, "E": -3.5, "G": -0.4, "H": -3.2, "I": 4.5,
    "L": 3.8, "K": -3.9, "M": 1.9, "F": 2.8, "P": -1.6,
    "S": -0.8, "T": -0.7, "W": -0.9, "Y": -1.3, "V": 4.2,
}

# Hopp-Woods hydrophilicity / surface antigenicity scale (higher = more surface-exposed / antigenic)
HOPP_WOODS: Dict[str, float] = {
    "A": -0.5, "R": 3.0, "N": 0.2, "D": 3.0, "C": -1.0,
    "Q": 0.2, "E": 3.0, "G": 0.0, "H": -0.5, "I": -1.8,
    "L": -1.8, "K": 3.0, "M": -1.3, "F": -2.5, "P": 0.0,
    "S": 0.3, "T": -0.4, "W": -3.4, "Y": -2.3, "V": -1.5,
}

AA_GROUPS: Dict[str, str] = {
    "A": "hydrophobic", "V": "hydrophobic", "I": "hydrophobic", "L": "hydrophobic", "M": "hydrophobic",
    "F": "aromatic", "Y": "aromatic", "W": "aromatic",
    "S": "polar", "T": "polar", "N": "polar", "Q": "polar", "C": "polar",
    "K": "positive", "R": "positive", "H": "positive",
    "D": "negative", "E": "negative",
    "G": "special", "P": "special",
}


def fetch_external_sequence(accession: str, source: str = "auto") -> Dict[str, Any]:
    """Fetch live FASTA sequence directly from NCBI GenBank/RefSeq or UniProtKB."""
    acc = accession.strip()
    if not re.match(r"^[A-Za-z0-9_.-]{3,30}$", acc):
        raise ValueError("Invalid accession format. Examples: HQ631427, NM_000546, P04725, P01308.")

    resolved_source = source
    if source == "auto":
        # UniProtKB accessions typically start with [OPQ][0-9] or [A-NR-Z][0-9] (6 or 10 chars, no underscore)
        if re.match(r"^[OPQ][0-9][A-Z0-9]{3}[0-9]$", acc.upper()) or re.match(
            r"^[A-NR-Z][0-9]([A-Z][A-Z0-9]{2}[0-9]){1,2}$", acc.upper()
        ):
            resolved_source = "uniprot"
        else:
            resolved_source = "ncbi"

    if resolved_source == "uniprot":
        url = f"https://rest.uniprot.org/uniprotkb/{acc.upper()}.fasta"
    else:
        url = (
            f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"
            f"?db=nuccore&id={acc}&rettype=fasta&retmode=text"
        )

    req = urllib.request.Request(url, headers={"User-Agent": "HelixForge/2.0 (Bioinformatics Workbench)"})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            fasta_text = resp.read().decode("utf-8", errors="replace").strip()
    except urllib.error.HTTPError as exc:
        raise ValueError(f"Accession '{acc}' not found on {resolved_source.upper()} (HTTP {exc.code}).") from exc
    except Exception as exc:
        raise ValueError(f"Could not reach {resolved_source.upper()} API: {exc}") from exc

    if not fasta_text or ">" not in fasta_text:
        raise ValueError(f"No FASTA sequence returned for '{acc}' from {resolved_source.upper()}.")

    records = parse_fasta(fasta_text)
    rec = records[0]
    return {
        "accession": acc,
        "source": resolved_source,
        "id": rec["id"],
        "description": rec["description"],
        "length": len(rec["sequence"]),
        "detected_type": detect_sequence_type(rec["sequence"]),
        "fasta": fasta_text,
    }


def _render_phylo_svg(tree: Any, method: str) -> str:
    """Render a clean, publication-ready horizontal phylogram SVG from a Bio.Phylo Tree."""
    terminals = tree.get_terminals()
    n_leaves = len(terminals)
    if n_leaves == 0:
        return "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='120'></svg>"

    # Compute x (cumulative branch length) and y (vertical layout)
    depths = tree.depths()
    if not any(depths.values()):
        depths = tree.depths(unit_branch_lengths=True)
    max_depth = max(depths.values()) or 1.0

    y_coords: Dict[Any, float] = {}
    row_h = 46
    top_pad = 54
    left_pad = 36
    tree_w = 460
    label_w = 180
    width = left_pad + tree_w + label_w
    height = top_pad + n_leaves * row_h + 44

    for idx, leaf in enumerate(terminals):
        y_coords[leaf] = top_pad + idx * row_h

    def assign_internal_y(clade: Any) -> float:
        if clade in y_coords:
            return y_coords[clade]
        child_ys = [assign_internal_y(c) for c in clade.clades]
        y_val = (min(child_ys) + max(child_ys)) / 2.0
        y_coords[clade] = y_val
        return y_val

    assign_internal_y(tree.root)

    def x_pos(clade: Any) -> float:
        return left_pad + (depths.get(clade, 0.0) / max_depth) * tree_w

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
        '<rect width="100%" height="100%" fill="#0b1220" rx="10"/>',
        f'<text x="20" y="28" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700">'
        f'HelixForge Phylogenetic Tree ({method.upper()} · {n_leaves} taxa)</text>',
    ]

    def draw_clade(clade: Any) -> None:
        cx = x_pos(clade)
        cy = y_coords[clade]
        if clade.clades:
            child_ys = [y_coords[c] for c in clade.clades]
            parts.append(
                f'<line x1="{cx:.1f}" y1="{min(child_ys):.1f}" x2="{cx:.1f}" y2="{max(child_ys):.1f}" '
                f'stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>'
            )
            for child in clade.clades:
                ch_x = x_pos(child)
                ch_y = y_coords[child]
                parts.append(
                    f'<line x1="{cx:.1f}" y1="{ch_y:.1f}" x2="{ch_x:.1f}" y2="{ch_y:.1f}" '
                    f'stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>'
                )
                bl = child.branch_length or 0.0
                if bl > 0.0005:
                    mid_x = (cx + ch_x) / 2.0
                    parts.append(
                        f'<text x="{mid_x:.1f}" y="{ch_y - 5:.1f}" text-anchor="middle" fill="#94a3b8" '
                        f'font-family="monospace" font-size="9">{bl:.3f}</text>'
                    )
                draw_clade(child)
        else:
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.5" fill="#34d399"/>')
            parts.append(
                f'<text x="{cx + 12:.1f}" y="{cy + 4:.1f}" fill="#f1f5f9" '
                f'font-family="monospace" font-size="12" font-weight="700">{clade.name}</text>'
            )

    draw_clade(tree.root)

    # Scale bar
    scale_val = round(max_depth / 4.0, 3) or 0.05
    scale_px = (scale_val / max_depth) * tree_w
    sy = height - 20
    parts.append(f'<line x1="{left_pad}" y1="{sy}" x2="{left_pad + scale_px:.1f}" y2="{sy}" stroke="#cbd5e1" stroke-width="2"/>')
    parts.append(
        f'<text x="{left_pad + scale_px / 2:.1f}" y="{sy - 6}" text-anchor="middle" fill="#94a3b8" '
        f'font-family="monospace" font-size="10">Scale: {scale_val} subst/site</text>'
    )
    parts.append("</svg>")
    return "".join(parts)


def build_phylogenetic_tree(fasta: str, method: str = "nj") -> Dict[str, Any]:
    """Construct a Neighbor-Joining or UPGMA phylogenetic tree from 3+ FASTA sequences."""
    records = parse_fasta(fasta)
    if len(records) < 3:
        raise ValueError("Provide at least 3 sequences in FASTA format to construct a phylogenetic tree.")

    aln = run_alignment(fasta, mode="global")
    labels = aln["identity_matrix"]["labels"]
    id_vals = aln["identity_matrix"]["values"]

    # BioPython DistanceMatrix requires lower-triangular list of lists
    lower_tri: List[List[float]] = []
    dist_full: List[List[float]] = []
    for i in range(len(labels)):
        row_tri: List[float] = []
        row_full: List[float] = []
        for j in range(len(labels)):
            d = round(max(0.0, 1.0 - (id_vals[i][j] / 100.0)), 5)
            row_full.append(d)
            if j <= i:
                row_tri.append(d)
        lower_tri.append(row_tri)
        dist_full.append(row_full)

    dm = DistanceMatrix(names=labels, matrix=lower_tri)
    constructor = DistanceTreeConstructor()
    tree = constructor.upgma(dm) if method == "upgma" else constructor.nj(dm)
    tree.ladderize()

    newick_buf = io.StringIO()
    Phylo.write(tree, newick_buf, "newick")
    newick_str = newick_buf.getvalue().strip()

    svg_str = _render_phylo_svg(tree, method)
    return {
        "method": method,
        "taxa_count": len(labels),
        "labels": labels,
        "distance_matrix": dist_full,
        "newick": newick_str,
        "tree_svg": svg_str,
        "average_conservation_pct": aln["average_conservation_pct"],
    }


def design_crispr_guides(dna_raw: str, nuclease: str = "spcas9", top_n: int = 15) -> Dict[str, Any]:
    """Scan both strands for CRISPR-Cas9 (NGG) or Cas12a (TTTV) sgRNA targets with efficiency scoring."""
    records = parse_fasta(dna_raw)
    dna = re.sub(r"[^ATGC]", "", records[0]["sequence"].upper())
    if len(dna) < 30:
        raise ValueError("DNA sequence must be at least 30 bp for CRISPR guide RNA design.")

    seq_len = len(dna)
    rev_dna = str(Seq(dna).reverse_complement())

    # Pre-count 12-nt seeds across both strands for internal off-target specificity
    seed_counts: Dict[str, int] = {}
    for s in (dna, rev_dna):
        for i in range(len(s) - 12 + 1):
            kmer = s[i : i + 12]
            seed_counts[kmer] = seed_counts.get(kmer, 0) + 1

    guides: List[Dict[str, Any]] = []

    def score_spacer(spacer: str, pam: str) -> Tuple[float, List[str]]:
        score = 65.0
        warnings: List[str] = []
        gc = gc_fraction(Seq(spacer)) * 100.0
        if 45.0 <= gc <= 65.0:
            score += 18.0
        elif 35.0 <= gc <= 75.0:
            score += 6.0
        else:
            score -= 18.0
            warnings.append(f"Suboptimal GC ({gc:.0f}%)")

        # Doench-inspired heuristics for SpCas9
        if spacer[-1] == "G":
            score += 8.0
        if spacer[-1] == "C":
            score -= 4.0
        if spacer[0] == "G":
            score += 4.0  # U6 promoter transcription start preference

        if "TTTT" in spacer:
            score -= 28.0
            warnings.append("Poly-T (U6 Pol III terminator)")
        if "GGGG" in spacer or "CCCC" in spacer or "AAAA" in spacer:
            score -= 10.0
            warnings.append("Homopolymer run")

        seed = spacer[-12:]
        if seed_counts.get(seed, 1) > 1:
            score -= 14.0
            warnings.append(f"Seed repeats {seed_counts[seed]}x in target")

        return max(5.0, min(99.0, round(score, 1))), warnings

    for strand, s in [("+", dna), ("-", rev_dna)]:
        if nuclease == "cas12a":
            # PAM = TTT[ACG] followed by 20-nt spacer
            for m in re.finditer(r"(?=TTT[ACG])", s):
                idx = m.start()
                if idx + 24 <= len(s):
                    pam = s[idx : idx + 4]
                    spacer = s[idx + 4 : idx + 24]
                    eff, warns = score_spacer(spacer, pam)
                    cut_s = idx + 22
                    cut_bp = cut_s if strand == "+" else seq_len - cut_s + 1
                    start_bp = idx + 5 if strand == "+" else seq_len - (idx + 24) + 1
                    end_bp = idx + 24 if strand == "+" else seq_len - (idx + 4)
                    guides.append(
                        {
                            "spacer": spacer,
                            "pam": pam,
                            "strand": strand,
                            "start_bp": start_bp,
                            "end_bp": end_bp,
                            "cut_position_bp": cut_bp,
                            "gc_pct": round(gc_fraction(Seq(spacer)) * 100.0, 1),
                            "efficiency_score": eff,
                            "warnings": warns,
                            "oligo_top": f"AGAT{spacer}",
                            "oligo_bottom": f"AAAA{str(Seq(spacer).reverse_complement())}",
                        }
                    )
        else:
            # SpCas9: 20-nt spacer followed by NGG PAM
            for m in re.finditer(r"(?=[ATGC]GG)", s):
                idx = m.start()
                if idx >= 20:
                    spacer = s[idx - 20 : idx]
                    pam = s[idx : idx + 3]
                    eff, warns = score_spacer(spacer, pam)
                    cut_s = idx - 3  # 3 bp upstream of PAM
                    cut_bp = cut_s + 1 if strand == "+" else seq_len - cut_s
                    start_bp = idx - 19 if strand == "+" else seq_len - idx + 1
                    end_bp = idx if strand == "+" else seq_len - (idx - 20)
                    # Standard pX330 / BbsI cloning overhangs
                    g_spacer = spacer if spacer.startswith("G") else f"G{spacer}"
                    guides.append(
                        {
                            "spacer": spacer,
                            "pam": pam,
                            "strand": strand,
                            "start_bp": start_bp,
                            "end_bp": end_bp,
                            "cut_position_bp": cut_bp,
                            "gc_pct": round(gc_fraction(Seq(spacer)) * 100.0, 1),
                            "efficiency_score": eff,
                            "warnings": warns,
                            "oligo_top": f"CACC{g_spacer}",
                            "oligo_bottom": f"AAAC{str(Seq(g_spacer).reverse_complement())}",
                        }
                    )

    guides.sort(key=lambda g: g["efficiency_score"], reverse=True)
    return {
        "target_id": records[0]["id"],
        "sequence_length_bp": seq_len,
        "nuclease": nuclease,
        "total_pam_sites_found": len(guides),
        "guides": guides[:top_n],
    }


def simulate_mutation(dna_raw: str, position_1based: int, new_base: str) -> Dict[str, Any]:
    """Simulate a point mutation (SNP) on a coding DNA sequence and compute molecular + ProtParam impact."""
    records = parse_fasta(dna_raw)
    dna = re.sub(r"[^ATGC]", "", records[0]["sequence"].upper())
    nb = new_base.strip().upper()
    if nb not in ("A", "T", "G", "C"):
        raise ValueError("new_base must be one of A, T, G, C.")
    if not (1 <= position_1based <= len(dna)):
        raise ValueError(f"Position must be between 1 and {len(dna)}.")

    idx = position_1based - 1
    wt_base = dna[idx]
    mut_dna = dna[:idx] + nb + dna[idx + 1 :]

    # Codon context (frame +1)
    codon_idx = idx // 3
    codon_start = codon_idx * 3
    wt_codon = dna[codon_start : codon_start + 3]
    mut_codon = mut_dna[codon_start : codon_start + 3]
    wt_aa = str(Seq(wt_codon).translate()) if len(wt_codon) == 3 else "?"
    mut_aa = str(Seq(mut_codon).translate()) if len(mut_codon) == 3 else "?"

    if wt_base == nb:
        consequence = "No Change (Wild-Type)"
        severity = "none"
    elif wt_aa == mut_aa:
        consequence = "Synonymous (Silent)"
        severity = "low"
    elif mut_aa == "*":
        consequence = "Nonsense (Premature Stop Codon)"
        severity = "high"
    elif wt_aa == "*":
        consequence = "Stop-Loss (Readthrough)"
        severity = "high"
    elif codon_idx == 0 and wt_aa == "M":
        consequence = "Start-Loss"
        severity = "high"
    else:
        wt_grp = AA_GROUPS.get(wt_aa, "other")
        mut_grp = AA_GROUPS.get(mut_aa, "other")
        if wt_grp == mut_grp:
            consequence = f"Missense (Conservative: {wt_grp} → {mut_grp})"
            severity = "moderate"
        else:
            consequence = f"Missense (Radical: {wt_grp} → {mut_grp})"
            severity = "high"

    # Translate full proteins (stop at first stop codon)
    wt_trimmed = dna[: (len(dna) // 3) * 3]
    mut_trimmed = mut_dna[: (len(mut_dna) // 3) * 3]
    wt_prot = str(Seq(wt_trimmed).translate(to_stop=True))
    mut_prot = str(Seq(mut_trimmed).translate(to_stop=True))

    wt_props = analyze_protein_properties(wt_prot)
    mut_props = analyze_protein_properties(mut_prot)

    deltas = {}
    if wt_props and mut_props:
        deltas = {
            "delta_length_aa": mut_props["length_aa"] - wt_props["length_aa"],
            "delta_mw_da": round(mut_props["molecular_weight_da"] - wt_props["molecular_weight_da"], 2),
            "delta_pi": round(mut_props["isoelectric_point"] - wt_props["isoelectric_point"], 3),
            "delta_gravy": round(mut_props["gravy_hydropathy"] - wt_props["gravy_hydropathy"], 4),
            "delta_instability": round(mut_props["instability_index"] - wt_props["instability_index"], 2),
            "delta_charge_ph7_4": round(mut_props["charge_at_ph7_4"] - wt_props["charge_at_ph7_4"], 2),
        }

    # Check restriction site gain/loss
    wt_sites = {r["enzyme"]: set(r["cut_positions"]) for r in find_restriction_sites(dna)}
    mut_sites = {r["enzyme"]: set(r["cut_positions"]) for r in find_restriction_sites(mut_dna)}
    all_enzymes = set(wt_sites) | set(mut_sites)
    sites_gained = [e for e in sorted(all_enzymes) if len(mut_sites.get(e, set())) > len(wt_sites.get(e, set()))]
    sites_lost = [e for e in sorted(all_enzymes) if len(mut_sites.get(e, set())) < len(wt_sites.get(e, set()))]

    return {
        "target_id": records[0]["id"],
        "hgvs_dna": f"c.{position_1based}{wt_base}>{nb}",
        "hgvs_protein": f"p.{wt_aa}{codon_idx + 1}{mut_aa}",
        "position_bp": position_1based,
        "wt_base": wt_base,
        "mut_base": nb,
        "codon_index": codon_idx + 1,
        "wt_codon": wt_codon,
        "mut_codon": mut_codon,
        "wt_aa": wt_aa,
        "mut_aa": mut_aa,
        "consequence": consequence,
        "severity": severity,
        "wt_properties": wt_props,
        "mut_properties": mut_props,
        "deltas": deltas,
        "restriction_sites_gained": sites_gained,
        "restriction_sites_lost": sites_lost,
    }


def compute_protein_profiles(sequence_raw: str, window_size: int = 9) -> Dict[str, Any]:
    """Compute sliding-window Kyte-Doolittle hydropathy & Hopp-Woods surface antigenicity profiles."""
    records = parse_fasta(sequence_raw)
    seq = records[0]["sequence"].upper()
    detected = detect_sequence_type(seq)

    if detected in ("dna", "rna"):
        dna = re.sub(r"[^ATGCN]", "", seq.replace("U", "T"))
        orfs = find_orfs(dna, min_aa=15)
        if orfs:
            protein = orfs[0]["protein"]
        else:
            trimmed = dna[: (len(dna) // 3) * 3]
            protein = str(Seq(trimmed).translate(to_stop=True))
    else:
        protein = re.sub(r"[^ACDEFGHIKLMNPQRSTVWY]", "", seq)

    if len(protein) < window_size:
        raise ValueError(f"Protein length ({len(protein)} aa) must be at least window_size ({window_size}).")

    half = window_size // 2
    points: List[Dict[str, Any]] = []
    hydrophobic_peaks: List[Dict[str, Any]] = []
    antigenic_peaks: List[Dict[str, Any]] = []

    for i in range(half, len(protein) - half):
        win = protein[i - half : i + half + 1]
        kd = round(sum(KYTE_DOOLITTLE.get(aa, 0.0) for aa in win) / len(win), 3)
        hw = round(sum(HOPP_WOODS.get(aa, 0.0) for aa in win) / len(win), 3)
        pt = {"position": i + 1, "aa": protein[i], "window": win, "hydropathy": kd, "antigenicity": hw}
        points.append(pt)
        if kd >= 1.6:
            hydrophobic_peaks.append(pt)
        if hw >= 0.8:
            antigenic_peaks.append(pt)

    # Top non-overlapping antigenic windows (potential B-cell epitopes)
    top_epitopes = sorted(points, key=lambda p: p["antigenicity"], reverse=True)[:6]

    return {
        "id": records[0]["id"],
        "source_type": detected,
        "protein_length_aa": len(protein),
        "window_size": window_size,
        "points": points,
        "transmembrane_residue_count": len(hydrophobic_peaks),
        "high_antigenicity_count": len(antigenic_peaks),
        "top_antigenic_regions": top_epitopes,
    }
