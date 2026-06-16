from itertools import product

# Pre-processed codon table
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

# Gli-D2 as one long continuous string (pre-processed)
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
CACCTTCAGGGCACCATTTGCTAGCATAGTCGCGGGCATTGGTGGCCAATATCGATGA"""

def find_peptide_fastest(peptide, gli_dna):
    """
    Fastest approach: search through Gli-D2 DNA and check if any segment
    translates to the target peptide
    """
    peptide = peptide.upper()
    peptide_len = len(peptide)
    required_length = peptide_len * 3
    
    # Quick validation of input peptide
    for aa in peptide:
        if aa not in codon_table:
            print(f"⚠️ Unknown amino acid '{aa}' in peptide '{peptide}'")
            return None
    
    print(f"🔍 Searching for peptide: {peptide} (length: {peptide_len} AA, {required_length} bp)")
    
    matches = []
    
    # Search through all possible starting positions in Gli-D2
    for i in range(len(gli_dna) - required_length + 1):
        dna_candidate = gli_dna[i:i + required_length]
        
        # Check if this DNA segment translates to our peptide
        valid = True
        for j in range(peptide_len):
            codon = dna_candidate[j*3:(j+1)*3]
            target_aa = peptide[j]
            
            # Check if codon is valid for this amino acid
            if codon not in codon_table[target_aa]:
                valid = False
                break
        
        if valid:
            matches.append(dna_candidate)
    
    return matches

def reverse_translate_original(peptide):
    """Original function for comparison (not recommended for long peptides)"""
    codon_choices = []
    for aa in peptide:
        if aa not in codon_table:
            print(f"⚠️ Unknown amino acid '{aa}', skipping peptide '{peptide}'.")
            return []
        codon_choices.append(codon_table[aa])
    
    # Cartesian product to get all codon combinations
    all_possible_dna = [''.join(codon_combo) for codon_combo in product(*codon_choices)]
    print(f"Total possible sequences for {peptide}: {len(all_possible_dna)}")
    
    return all_possible_dna

def main():
    # Pre-process Gli-D2 once
    gli_d2_clean = Gli_D2.replace("\n", "").replace(" ", "").replace("\"", "").replace("'", "").upper()
    print(f"🧬 Gli-D2 length: {len(gli_d2_clean)} base pairs")
    print(f"📖 Gli-D2 translates to: {len(gli_d2_clean) // 3} amino acids")
    print("-" * 50)
    
    # Pre-defined peptides for quick testing
    predefined_peptides = [
        "TQQPQQPFPQ",
        "SQQPQQPFPQPQ", 
        "QAFPQQPQQPFPQ",
        "TQQPQQPFPQQPQQPFPQ",
        "PQTQQPQQPFPQFQQPQQPFPQPQQP",
        "FPQQPQLPFPQQPQQPFPQPQQPQ",
        "QPQLPFPQQPQQPFPQPQQPQQPSPQSQQPQQPFPQ",
        "QQPQQPFPQPQQTFPQQPQLPFPQQPQQPFP"
    ]
    
    print("Pre-defined peptides available:")
    for i, peptide in enumerate(predefined_peptides, 1):
        print(f"  {i}. {peptide}")
    print("-" * 50)
    
    while True:
        print("\nChoose an option:")
        print("1. Enter a custom peptide")
        print("2. Use a predefined peptide") 
        print("3. Test all predefined peptides")
        print("4. Exit")
        
        choice = input("Your choice (1-4): ").strip()
        
        if choice == "1":
            peptide = input("Enter your protein (peptide): ").upper()
            if not peptide:
                print("❌ Please enter a valid peptide")
                continue
                
            matches = find_peptide_fastest(peptide, gli_d2_clean)
            
            if matches:
                print(f"✅ Found {len(matches)} match(es) in Gli-D2:")
                for i, match in enumerate(matches, 1):
                    print(f"   Match {i}: {match}")
            else:
                print("❌ Peptide not found in Gli-D2")
                
        elif choice == "2":
            print("Predefined peptides:")
            for i, peptide in enumerate(predefined_peptides, 1):
                print(f"  {i}. {peptide}")
            
            try:
                peptide_idx = int(input("Select peptide number: ")) - 1
                if 0 <= peptide_idx < len(predefined_peptides):
                    peptide = predefined_peptides[peptide_idx]
                    matches = find_peptide_fastest(peptide, gli_d2_clean)
                    
                    if matches:
                        print(f"✅ Found {len(matches)} match(es) in Gli-D2:")
                        for i, match in enumerate(matches, 1):
                            print(f"   Match {i}: {match}")
                    else:
                        print("❌ Peptide not found in Gli-D2")
                else:
                    print("❌ Invalid selection")
            except ValueError:
                print("❌ Please enter a valid number")
                
        elif choice == "3":
            print("Testing all predefined peptides...")
            found_any = False
            for peptide in predefined_peptides:
                matches = find_peptide_fastest(peptide, gli_d2_clean)
                if matches:
                    print(f"✅ '{peptide}': FOUND {len(matches)} match(es)")
                    found_any = True
                else:
                    print(f"❌ '{peptide}': NOT FOUND")
            
            if not found_any:
                print("No matches found for any predefined peptides.")
                
        elif choice == "4":
            print("👋 Goodbye!")
            break
            
        else:
            print("❌ Invalid choice, please try again")


if __name__ == "__main__":
    print("=" * 60)
    print("           🧬 PEPTIDE SEARCH IN GLI-D2")
    print("=" * 60)
    
    # Uncomment the line below to see performance comparison
    # compare_methods()
    
    main()