from blast import run_blast
from dna_to_protein import dna_to_protein, protein_to_dna

def main():
    while True:
        print("\n=== BioPython Tools ===")
        print("1: DNA → Protein")
        print("2: Protein → DNA") 
        print("3: BLAST Search")
        print("4: Exit")
        
        mode = input("\nChoose mode (1-4): ").strip()

        if mode == "1":
            dna = input("Enter DNA sequence: ")
            try:
                print(f"Protein: {dna_to_protein(dna)}")
            except Exception as e:
                print(f"Error: {e}")

        elif mode == "2":
            prot = input("Enter protein sequence: ")
            try:
                print(f"DNA: {protein_to_dna(prot)}")
            except Exception as e:
                print(f"Error: {e}")

        elif mode == "3":
            seq = input("Enter sequence to BLAST: ")
            seq_type = input("Is this DNA or protein? (dna/protein): ").lower()
            if seq_type not in ['dna', 'protein']:
                print("Invalid type. Using 'protein' as default.")
                seq_type = 'protein'
            run_blast(seq, seq_type)

        elif mode == "4":
            print("Goodbye!")
            break

        else:
            print("Invalid choice. Please try again.")

if __name__ == "__main__":
    main()