"""Pytest verification suite for HelixForge FastAPI scientific engine."""

from fastapi.testclient import TestClient

from app.main import app
from app.presets import GFP_CDS, GLI_D2_DNA, GLI_D2_EPITOPES, GLIADIN_HOMOLOGS_FASTA, HUMAN_INSULIN_PROTEIN

client = TestClient(app)


def test_health_and_presets():
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    p = client.get("/api/v1/presets")
    assert p.status_code == 200
    assert "gli_d2_dna" in p.json()["benchmarks"]
    assert len(p.json()["structures"]) >= 4


def test_sequence_analyze_dna_and_protein():
    r = client.post("/api/v1/sequence/analyze", json={"sequence": f">GFP\n{GFP_CDS}"})
    assert r.status_code == 200
    data = r.json()
    assert data["detected_type"] == "dna"
    assert data["gc_content_pct"] > 50
    assert len(data["orfs"]) >= 1
    assert data["primary_protein_properties"]["molecular_weight_kda"] > 20

    rp = client.post("/api/v1/sequence/analyze", json={"sequence": HUMAN_INSULIN_PROTEIN})
    assert rp.status_code == 200
    assert rp.json()["detected_type"] == "protein"
    assert rp.json()["protein_properties"]["isoelectric_point"] > 0


def test_peptide_scan_gli_d2():
    r = client.post(
        "/api/v1/peptide/scan",
        json={
            "dna_fasta": f">Gli_D2\n{GLI_D2_DNA}",
            "peptides": GLI_D2_EPITOPES,
            "max_mismatches": 1,
            "search_reverse_strand": True,
        },
    )
    assert r.status_code == 200
    data = r.json()
    assert data["total_hits"] >= 1
    assert any(h["mismatches"] == 0 for h in data["hits"])


def test_multiple_sequence_alignment_and_svg():
    r = client.post("/api/v1/align", json={"fasta": GLIADIN_HOMOLOGS_FASTA, "mode": "global"})
    assert r.status_code == 200
    data = r.json()
    assert data["sequence_count"] == 4
    assert data["average_conservation_pct"] > 50
    assert "<svg" in data["publication_svg"]


def test_codon_optimize_and_primers_and_methods():
    rc = client.post(
        "/api/v1/codon/optimize",
        json={"protein": "MSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKFICTT", "organism": "e_coli"},
    )
    assert rc.status_code == 200
    assert rc.json()["dna_length_bp"] == 150

    rpr = client.post("/api/v1/primers/design", json={"dna": GFP_CDS})
    assert rpr.status_code == 200
    assert rpr.json()["pairs_found"] >= 1

    rm = client.post(
        "/api/v1/export/methods",
        json={"project_title": "Wheat Gli-D2 Celiac Epitope Audit", "workflow_type": "peptide_mapping"},
    )
    assert rm.status_code == 200
    assert "BioPython" in rm.json()["methods_paragraph"]
    assert "@software{helixforge2026" in rm.json()["bibtex"]


def test_v2_phylogenetic_tree_nj_and_upgma():
    r = client.post("/api/v1/phylo/tree", json={"fasta": GLIADIN_HOMOLOGS_FASTA, "method": "nj"})
    assert r.status_code == 200
    data = r.json()
    assert data["taxa_count"] == 4
    assert "(" in data["newick"] and ";" in data["newick"]
    assert "<svg" in data["tree_svg"]

    r2 = client.post("/api/v1/phylo/tree", json={"fasta": GLIADIN_HOMOLOGS_FASTA, "method": "upgma"})
    assert r2.status_code == 200
    assert r2.json()["method"] == "upgma"


def test_v2_crispr_design_spcas9_and_cas12a():
    r = client.post("/api/v1/crispr/design", json={"dna": GFP_CDS, "nuclease": "spcas9", "top_n": 10})
    assert r.status_code == 200
    data = r.json()
    assert data["total_pam_sites_found"] >= 5
    assert len(data["guides"]) == 10
    assert data["guides"][0]["efficiency_score"] >= data["guides"][-1]["efficiency_score"]
    assert data["guides"][0]["oligo_top"].startswith("CACC")

    r2 = client.post("/api/v1/crispr/design", json={"dna": GLI_D2_DNA, "nuclease": "cas12a", "top_n": 5})
    assert r2.status_code == 200
    assert r2.json()["total_pam_sites_found"] >= 1


def test_v2_mutation_simulator_and_protein_profiles():
    # Position 4 in GFP_CDS is 'G' (GTG = Val); mutating to 'A' gives ATG (Met) -> Missense
    rm = client.post("/api/v1/mutation/simulate", json={"dna": GFP_CDS, "position": 4, "new_base": "A"})
    assert rm.status_code == 200
    mdata = rm.json()
    assert mdata["hgvs_dna"] == "c.4G>A"
    assert "Missense" in mdata["consequence"]
    assert "delta_mw_da" in mdata["deltas"]

    # Hydropathy & Antigenicity profile
    rp = client.post("/api/v1/protein/profile", json={"sequence": HUMAN_INSULIN_PROTEIN, "window_size": 9})
    assert rp.status_code == 200
    pdata = rp.json()
    assert len(pdata["points"]) > 50
    assert len(pdata["top_antigenic_regions"]) >= 3
