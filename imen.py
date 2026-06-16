from itertools import product

Valid_options = []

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

# Gli-D2 as one long continuous string
Gli_D2 = """ATGAATATCCAGGTCGACCCTAGCAGCCAAGTACAATGGCCGCAACAACAACCATTCCTGCAGCCTCACC
AACCATTCTCCCAGCAACCACAACAAATATTTCCCCAACCCCAACAAACATTCCCCCATCAACCACAACA
ACCATTTCCCCAGTCACAGCAACCACAACAACCTTTTCCCCAGCCCCAACAACAATTCCCGCAGCCCCAA
CAACCGCAACAATCATTCCCCCAGCAGCAACAACTGTTGATTCAGCCATATCTACAACAACAGATGAACC
CCTGCAAGAATTACCTCTTGCAGCAATGCAACCCCGTGTCATTAGTGTCGTCCCTCGTGTCAATGATCTT
GCCACGAAGTGATTGCCAGGTGATGCGGCAACAATGTTGTCAACAACTAGCACAAATTCCTCAGCAACTC
CAGTGTGCAGCCATCCATAGCGTCGTGCATTCCATCATCATGCAGCAAGAACAACAAGAACAACTACAGG
GTGTGCAAATCCTGGTGCCACTGTCTCAACAGCAACAGGTGGGTCAAGGTATTCTCGTCCAGGGTCAAGG
CATCATCCAACCTCAACAACCAGCTCAATTGGAGGTGATCAGGTCATTGGTGTTGCAAACTCTTCCAACC
ATGTGCAACGTGTATGTCCCACCTTACTGCTCCACCATCAGGGCACCATTTGCTAGCATAGTCGCGGGCA
TTGGTGGCCAATATCGATGA"""

# Function to generate all possible DNA sequences from peptide and filter by temperature
def reverse_translate(peptide):
    codon_choices = []
    for aa in peptide:
        if aa not in codon_table:
            print(f"⚠️ Unknown amino acid '{aa}', skipping peptide '{peptide}'.")
            return []
        codon_choices.append(codon_table[aa])
    
    # Cartesian product to get all codon combinations
    all_possible_dna = [''.join(codon_combo) for codon_combo in product(*codon_choices)]
    print(f"Total possible sequences for {peptide}: {all_possible_dna}")
    
    return all_possible_dna


# --- Main interactive part ---
peptides = [
   "TQQPQQPFPQ",
    "SQQPQQPFPQPQ", 
    "QAFPQQPQQPFPQ",
    "TQQPQQPFPQQPQQPFPQ",
    "PQTQQPQQPFPQFQQPQQPFPQPQQP",
    "FPQQPQLPFPQQPQQPFPQPQQPQ",
    "QPQLPFPQQPQQPFPQPQQPQQPSPQSQQPQQPFPQ",
    "QQPQQPFPQPQQTFPQQPQLPFPQQPQQPFP"
]

stop = True
while stop:
    w = input("Give me your protein (peptide): ")
    dna_seqs = reverse_translate(w)
    Gli_D2 = Gli_D2.replace("\n", "").replace(" ", "").replace("\"", "").replace("'", "")
    for seq in dna_seqs :
        if seq in Gli_D2: 
            print(f"✅ Gli-D2 found in: {seq}")
            exit(0)
           
            

    x = input("\nDo you want to add more proteins? (Y/n): ")
    if x.lower() == "n":
        stop = False
