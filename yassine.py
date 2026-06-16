from Bio.Align import PairwiseAligner

aligner = PairwiseAligner()
aligner.mode = 'global'  # equivalent to globalxx in pairwise2
alignments = aligner.align("ACCGT", "ACG")

# Show results
for aln in alignments:
    print(aln)
    print(f"Score: {aln.score}")
