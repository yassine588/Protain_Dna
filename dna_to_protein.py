from Bio.Seq import Seq

"""template_dna="ATGGCCATTGTAATGGGCCGCTGAAAGGGTGACCGATAG"
template_dna=coding_dna.reverse_complement()
message_rna=coding_dna.transcribe()
coding_dna=message_rna.back_transcribe()
coding_dna.translate()"""

def dna_to_protein(dna_seq):
    """
    Convert DNA sequence to protein sequence
    """
    # Remove whitespace and validate
    dna_seq = dna_seq.replace("\n", "").replace(" ", "").upper()
    
    # Validate DNA characters
    valid_chars = set('ATCG')
    if not all(c in valid_chars for c in dna_seq):
        raise ValueError("Invalid DNA sequence - contains non-ATCG characters")
    
    if len(dna_seq) % 3 != 0:
        print("⚠️  Warning: DNA sequence length is not a multiple of 3")
    
    seq_obj = Seq(dna_seq)
    protein = seq_obj.translate(to_stop=False)
    return str(protein)

def protein_to_dna(protein_seq):
    """
    Convert protein sequence back to DNA using most common codons
    """
    # Remove whitespace and validate
    protein_seq = protein_seq.replace("\n", "").replace(" ", "").upper()
    
    # Validate protein characters
    valid_aa = set('ARNDCQEGHILKMFPSTWYV')
    if not all(aa in valid_aa for aa in protein_seq):
        raise ValueError("Invalid protein sequence - contains non-amino acid characters")
    
    codon_table = {
        'A': ['GCT','GCC','GCA','GCG'],
        'R': ['CGT','CGC','CGA','CGG','AGA','AGG'],
        'N': ['AAT','AAC'],
        'D': ['GAT','GAC'],
        'C': ['TGT','TGC'],
        'Q': ['CAA','CAG'],
        'E': ['GAA','GAG'],
        'G': ['GGT','GGC','GGA','GGG'],
        'H': ['CAT','CAC'],
        'I': ['ATT','ATC','ATA'],
        'L': ['TTA','TTG','CTT','CTC','CTA','CTG'],
        'K': ['AAA','AAG'],
        'M': ['ATG'],
        'F': ['TTT','TTC'],
        'P': ['CCT','CCC','CCA','CCG'],
        'S': ['TCT','TCC','TCA','TCG','AGT','AGC'],
        'T': ['ACT','ACC','ACA','ACG'],
        'W': ['TGG'],
        'Y': ['TAT','TAC'],
        'V': ['GTT','GTC','GTA','GTG'],
        '*': ['TAA', 'TAG', 'TGA']  # Stop codons
    }

    dna = ''.join(codon_table.get(aa, ['NNN'])[0] for aa in protein_seq.upper())
    return dna