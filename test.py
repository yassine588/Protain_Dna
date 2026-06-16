from itertools import product

codon_table = {
    'A': ['GCT', 'GCC', 'GCA', 'GCG'],
    'R': ['CGT', 'CGC', 'CGA', 'CGG', 'AGA', 'AGG'],
    'N': ['AAT', 'AAC'],
    'D': ['GAT', 'GAC'],
    'C': ['TGT', 'TGC'],
    'Q': ['CAA', 'CAG'],
    'E': ['GAA', 'GAG'],
    'G': ['GGT', 'GGC', 'GGA', 'GGG'],
    'H': ['CAT', 'CAC'],
    'I': ['ATT', 'ATC', 'ATA'],
    'L': ['TTA', 'TTG', 'CTT', 'CTC', 'CTA', 'CTG'],
    'K': ['AAA', 'AAG'],
    'M': ['ATG'],
    'F': ['TTT', 'TTC'],
    'P': ['CCT', 'CCC', 'CCA', 'CCG'],
    'S': ['TCT', 'TCC', 'TCA', 'TCG', 'AGT', 'AGC'],
    'T': ['ACT', 'ACC', 'ACA', 'ACG'],
    'W': ['TGG'],
    'Y': ['TAT', 'TAC'],
    'V': ['GTT', 'GTC', 'GTA', 'GTG']
}

Gli_D2 = """ATGAATATCCAGGTCGACCCTAGCAGCCAAGTACAATGGCCGCAACAACAACCATTCCTGCAGCCTCACC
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
CACCTTCAGGGCACCATTTGCTAGCATAGTCGCGGGCATTGGTGGCCAATATCGATGA""".replace("\n", "")

def peptide_in_gene(peptide, gene):
    peptide = peptide.upper()
    for i in range(len(gene) - 3 * len(peptide) + 1):
        match = True
        for j, aa in enumerate(peptide):
            codon = gene[i + j * 3 : i + j * 3 + 3]
            if codon not in codon_table[aa]:
                match = False
                break
        if match:
            # Return the matched DNA sequence
            return gene[i:i + 3 * len(peptide)]
    return None


# --- Main program ---
while True:
    w = input("Give me your protein (peptide): ").strip()
    result = peptide_in_gene(w, Gli_D2)
    
    if result:
        print(f"✅ Gli-D2 found in: {result}")
    else:
        print("❌ Not found in Gli-D2.")
    
    x = input("\nDo you want to add more proteins? (Y/n): ")
    if x.lower() == "n":
        break
